import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@/lib/upstash/redis";

export type RateLimitPreset =
  | "authSignIn"
  | "authSignUp"
  | "authEmailIp"
  | "authEmailAddress"
  | "authPasswordReset"
  | "aiBurst"
  | "aiDaily"
  | "billing"
  | "webhook";

type FailureMode = "open" | "closed";

export type RateLimitResult = {
  success: boolean;
  reason?: "limited" | "unavailable";
  limit: number;
  remaining: number;
  resetAt: number;
  /** Seconds until a blocked/unavailable request should be retried. */
  retryAfter: number;
};

/** Durable policy metadata used by the implementation, tests, and security docs. */
export const RATE_LIMIT_POLICIES: Record<
  RateLimitPreset,
  {
    limit: number;
    window: string;
    failureMode: FailureMode;
    identifier: "ip" | "email" | "user";
  }
> = {
  authSignIn: {
    limit: 15,
    window: "10 m",
    failureMode: "closed",
    identifier: "ip",
  },
  authSignUp: {
    limit: 5,
    window: "1 h",
    failureMode: "closed",
    identifier: "ip",
  },
  authEmailIp: {
    limit: 5,
    window: "15 m",
    failureMode: "closed",
    identifier: "ip",
  },
  authEmailAddress: {
    limit: 3,
    window: "1 h",
    failureMode: "closed",
    identifier: "email",
  },
  authPasswordReset: {
    limit: 10,
    window: "10 m",
    failureMode: "closed",
    identifier: "ip",
  },
  aiBurst: {
    limit: 8,
    window: "1 m",
    failureMode: "open",
    identifier: "user",
  },
  aiDaily: {
    limit: 200,
    window: "1 d",
    failureMode: "open",
    identifier: "user",
  },
  billing: {
    limit: 10,
    window: "1 m",
    failureMode: "open",
    identifier: "user",
  },
  webhook: {
    limit: 60,
    window: "1 m",
    failureMode: "open",
    identifier: "ip",
  },
};

/**
 * Vercel overwrites these forwarding headers at its trusted edge. Prefer its
 * platform-specific header, then the documented aliases. A future deployment
 * behind another proxy must re-evaluate this trust boundary instead of adding a
 * client-controlled header here.
 */
export function clientIp(headers: Headers): string {
  for (const name of [
    "x-vercel-forwarded-for",
    "x-forwarded-for",
    "x-real-ip",
  ]) {
    const candidate = headers.get(name)?.split(",")[0]?.trim();
    if (candidate && isIpAddress(candidate)) return candidate.toLowerCase();
  }
  return "unknown";
}

function isIpAddress(value: string): boolean {
  const ipv4 = value.split(".");
  if (
    ipv4.length === 4 &&
    ipv4.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
  ) {
    return true;
  }

  if (!value.includes(":") || !/^[0-9a-fA-F:.]+$/.test(value)) return false;
  try {
    // URL's host parser rejects malformed IPv6 without needing Node-only APIs.
    return Boolean(new URL(`http://[${value}]`).hostname);
  } catch {
    return false;
  }
}

const TIMEOUT_MS = 1_000;
type Algorithm = ReturnType<typeof Ratelimit.slidingWindow>;
type LimiterLike = {
  limit(identifier: string): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }>;
};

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
  authSignIn: build(Ratelimit.slidingWindow(15, "10 m"), "rl:auth:sign-in"),
  authSignUp: build(Ratelimit.slidingWindow(5, "1 h"), "rl:auth:sign-up"),
  authEmailIp: build(Ratelimit.slidingWindow(5, "15 m"), "rl:auth:email-ip"),
  authEmailAddress: build(
    Ratelimit.slidingWindow(3, "1 h"),
    "rl:auth:email-address",
  ),
  authPasswordReset: build(
    Ratelimit.slidingWindow(10, "10 m"),
    "rl:auth:password-reset",
  ),
  aiBurst: build(Ratelimit.slidingWindow(8, "1 m"), "rl:ai:burst"),
  aiDaily: build(Ratelimit.fixedWindow(200, "1 d"), "rl:ai:daily"),
  billing: build(Ratelimit.slidingWindow(10, "1 m"), "rl:billing"),
  webhook: build(Ratelimit.slidingWindow(60, "1 m"), "rl:webhook"),
};

type RateLimitServiceOptions = {
  limiters: Record<RateLimitPreset, LimiterLike | null>;
  isProduction: boolean;
  hashIdentifier?: (preset: RateLimitPreset, identifier: string) => Promise<string>;
  logger?: Pick<Console, "warn" | "error">;
};

/**
 * Builds the service around injectable limiter adapters so outage, expiry, and
 * identifier-isolation behavior can be tested without contacting real Upstash.
 */
export function createRateLimitService({
  limiters: adapters,
  isProduction,
  hashIdentifier = hashRateLimitIdentifier,
  logger = console,
}: RateLimitServiceOptions) {
  return async function check(
    preset: RateLimitPreset,
    identifier: string,
  ): Promise<RateLimitResult> {
    const policy = RATE_LIMIT_POLICIES[preset];
    const limiter = adapters[preset];

    if (!limiter) {
      if (policy.failureMode === "closed" && isProduction) {
        logger.error(`[rate-limit] ${preset} unavailable; request denied`);
        return unavailable(policy.limit);
      }
      return allowed(policy.limit);
    }

    try {
      const key = await hashIdentifier(preset, identifier);
      const result = await limiter.limit(key);
      const retryAfter = result.success
        ? 0
        : Math.max(1, Math.ceil((result.reset - Date.now()) / 1_000));

      if (!result.success) {
        logger.warn("[rate-limit] request blocked", {
          policy: preset,
          retryAfter,
        });
      }

      return {
        success: result.success,
        reason: result.success ? undefined : "limited",
        limit: result.limit,
        remaining: result.remaining,
        resetAt: result.reset,
        retryAfter,
      };
    } catch (error) {
      const decision =
        policy.failureMode === "closed" && isProduction
          ? "request denied"
          : "request allowed";
      logger.error(`[rate-limit] ${preset} check failed; ${decision}`, {
        errorType: error instanceof Error ? error.name : "UnknownError",
      });
      return policy.failureMode === "closed" && isProduction
        ? unavailable(policy.limit)
        : allowed(policy.limit);
    }
  };
}

function allowed(limit: number): RateLimitResult {
  return {
    success: true,
    limit,
    remaining: limit,
    resetAt: 0,
    retryAfter: 0,
  };
}

function unavailable(limit: number): RateLimitResult {
  return {
    success: false,
    reason: "unavailable",
    limit,
    remaining: 0,
    resetAt: Date.now() + 60_000,
    retryAfter: 60,
  };
}

/**
 * HMACs every Redis identifier, so Upstash never receives a raw IP, email,
 * user id, or token-derived value. Better Auth's server secret supplies the
 * pepper; the development fallback is used only when auth itself is unkeyed.
 */
export async function hashRateLimitIdentifier(
  preset: RateLimitPreset,
  identifier: string,
): Promise<string> {
  const encoder = new TextEncoder();
  const secret =
    process.env.BETTER_AUTH_SECRET ?? "cookd-development-rate-limit-key";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${preset}:${identifier.trim().toLowerCase()}`),
  );
  return Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export const rateLimit = createRateLimitService({
  limiters,
  isProduction: process.env.NODE_ENV === "production",
});

/** Standard response headers for HTTP entry points. */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(Math.max(0, result.remaining)),
  };
  if (result.resetAt > 0) {
    headers["RateLimit-Reset"] = String(
      Math.max(0, Math.ceil((result.resetAt - Date.now()) / 1_000)),
    );
  }
  if (!result.success) headers["Retry-After"] = String(result.retryAfter);
  return headers;
}

/** Authenticated AI gets a burst cap plus a high sustained abuse budget. */
export async function checkAiRateLimit(
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const burst = await rateLimit("aiBurst", userId);
  if (!burst.success) {
    return {
      ok: false,
      error:
        burst.reason === "unavailable"
          ? "AI protection is temporarily unavailable. Please try again shortly."
          : "You're generating a little too fast. Please wait a moment and try again.",
    };
  }

  const daily = await rateLimit("aiDaily", userId);
  if (!daily.success) {
    return {
      ok: false,
      error:
        daily.reason === "unavailable"
          ? "AI protection is temporarily unavailable. Please try again shortly."
          : "You've reached today's AI safety limit. Please try again tomorrow.",
    };
  }

  return { ok: true };
}
