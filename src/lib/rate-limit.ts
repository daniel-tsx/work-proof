import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@/lib/upstash/redis";

/**
 * Centralized rate limiting, backed by Upstash. Each preset is a sliding-window
 * limiter with values tuned to its surface; see `build()` call sites.
 *
 * Everything fails open. Rate limiting is defense, not correctness — auth still
 * requires valid credentials, the AI actions still enforce the billing quota,
 * and the billing webhook is still verified by HMAC signature. So we allow the
 * request whenever Upstash can't give a definitive answer:
 *   - not configured (`redis === null`),
 *   - too slow (`timeout` lets the request pass), or
 *   - errored (the try/catch in `rateLimit`).
 * An Upstash incident must never be able to lock users out.
 */

export type RateLimitPreset = "auth" | "ai" | "billing" | "webhook";

type Result = {
  success: boolean;
  /** Seconds until the window resets — for `Retry-After` / user messaging. */
  retryAfter: number;
};

const ALLOW: Result = { success: true, retryAfter: 0 };

/**
 * First client IP from standard proxy headers (used as the limit key for public
 * endpoints). Only as trustworthy as the platform in front of the app — a
 * deployment must sit behind a proxy that sets these headers for IP limits to be
 * meaningful. Returns `"unknown"` when absent, which buckets such requests
 * together rather than skipping the limit.
 */
export function clientIp(headers: Headers): string {
  const first = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (first) return first;
  return headers.get("x-real-ip") ?? "unknown";
}

/** Wait at most this long for Upstash before allowing the request through. */
const TIMEOUT_MS = 1000;

type Algorithm = ReturnType<typeof Ratelimit.slidingWindow>;

/**
 * Builds one preset limiter (or null when Upstash is off). `analytics: false`
 * keeps Redis command usage minimal; `ephemeralCache` is a per-instance map that
 * short-circuits already-blocked identifiers without a Redis round-trip — which
 * matters most during the floods these limits exist to stop.
 */
function build(limiter: Algorithm, prefix: string): Ratelimit | null {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter,
    prefix,
    analytics: false,
    timeout: TIMEOUT_MS,
    ephemeralCache: new Map(),
  });
}

const limiters: Record<RateLimitPreset, Ratelimit | null> = {
  // Unauthenticated auth endpoints, keyed by IP. Generous enough for honest
  // typos/retries, tight enough to stop credential stuffing, signup spam, and
  // password-reset email bombing.
  auth: build(Ratelimit.slidingWindow(15, "10 m"), "rl:auth"),
  // AI generations, keyed by user id. A burst guard over the monthly billing
  // quota — and the only AI cost cap when billing is off (everyone is unlimited
  // then). A real person never fires 8 generations a minute; a script does.
  ai: build(Ratelimit.slidingWindow(8, "1 m"), "rl:ai"),
  // Billing actions that call the Lemon Squeezy API, keyed by user id.
  billing: build(Ratelimit.slidingWindow(10, "1 m"), "rl:billing"),
  // Defense-in-depth flood guard on the billing webhook, keyed by IP. NOT the
  // security boundary (HMAC is); set well above real delivery rate.
  webhook: build(Ratelimit.slidingWindow(60, "1 m"), "rl:webhook"),
};

/**
 * Checks one request against a preset. `identifier` is the limit key (an IP for
 * public endpoints, a user id for authenticated ones). Allows the request when
 * Upstash isn't configured, is slow, or errors.
 */
export async function rateLimit(
  preset: RateLimitPreset,
  identifier: string,
): Promise<Result> {
  const limiter = limiters[preset];
  if (!limiter) return ALLOW;

  try {
    const { success, reset } = await limiter.limit(identifier);
    return {
      success,
      retryAfter: success
        ? 0
        : Math.max(0, Math.ceil((reset - Date.now()) / 1000)),
    };
  } catch (error) {
    // Never let a rate-limiter outage break the underlying request.
    console.error(`[rate-limit] ${preset} check failed, allowing request:`, error);
    return ALLOW;
  }
}

/**
 * Server-Action-friendly AI burst check. Returns the same `{ ok }` shape the AI
 * actions already use for the billing quota, so call sites stay uniform.
 */
export async function checkAiRateLimit(
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { success } = await rateLimit("ai", userId);
  if (success) return { ok: true };
  return {
    ok: false,
    error: "You're generating a little too fast. Please wait a moment and try again.",
  };
}
