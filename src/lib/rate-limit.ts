import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@/lib/upstash/redis";

/**
 * Centralized rate limiting, backed by Upstash. Each preset is a sliding-window
 * limiter with values tuned to its surface; see the comments below.
 *
 * Everything fails open: when Upstash isn't configured (`redis === null`), the
 * limiters are absent and `rateLimit()` allows the request. Rate limiting is
 * defense, not correctness — auth still requires valid credentials, the AI
 * actions still enforce the billing quota, and the billing webhook is still
 * verified by HMAC signature. The limiters only cap request *velocity* on top
 * of those guarantees.
 *
 * `analytics: false` keeps Redis command usage (and cost) minimal — one command
 * per checked request, and checks only happen on the few sensitive paths.
 */

export type RateLimitPreset = "auth" | "ai" | "billing" | "webhook";

type Result = {
  success: boolean;
  /** Seconds until the window resets — for `Retry-After` / user messaging. */
  retryAfter: number;
};

const ALLOW: Result = { success: true, retryAfter: 0 };

/** Build the preset limiters once, reused across invocations. Null when off. */
const limiters: Record<RateLimitPreset, Ratelimit | null> = redis
  ? {
      // Unauthenticated auth endpoints (sign-in, sign-up, password reset,
      // verification resend), keyed by IP. Generous enough for honest typos and
      // retries, tight enough to stop credential stuffing, signup spam, and
      // password-reset email bombing.
      auth: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(15, "10 m"),
        prefix: "rl:auth",
        analytics: false,
      }),
      // AI generations (Quick Capture, Strengthen, Readiness, Brag-doc), keyed
      // by user id. A *burst* guard on top of the monthly billing quota — and
      // the only AI cost protection that applies when billing is off (every
      // user is unlimited then). A real person never fires 8 generations a
      // minute; a script does.
      ai: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(8, "1 m"),
        prefix: "rl:ai",
        analytics: false,
      }),
      // Billing actions that call the Lemon Squeezy API (checkout, plan change,
      // cancel/resume, portal), keyed by user id. Caps accidental/abusive
      // hammering of an external paid API.
      billing: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, "1 m"),
        prefix: "rl:billing",
        analytics: false,
      }),
      // Defense-in-depth flood guard on the billing webhook, keyed by IP. NOT
      // the webhook's security boundary — HMAC signature verification is. Set
      // well above Lemon Squeezy's real delivery rate.
      webhook: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(60, "1 m"),
        prefix: "rl:webhook",
        analytics: false,
      }),
    }
  : { auth: null, ai: null, billing: null, webhook: null };

/**
 * Checks one request against a preset. `identifier` is the limit key (an IP for
 * public endpoints, a user id for authenticated ones). Allows the request when
 * Upstash isn't configured.
 */
export async function rateLimit(
  preset: RateLimitPreset,
  identifier: string,
): Promise<Result> {
  const limiter = limiters[preset];
  if (!limiter) return ALLOW;

  const { success, reset } = await limiter.limit(identifier);
  return {
    success,
    retryAfter: success ? 0 : Math.max(0, Math.ceil((reset - Date.now()) / 1000)),
  };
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
