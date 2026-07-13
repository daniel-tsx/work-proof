import assert from "node:assert/strict";
import test from "node:test";

import {
  clientIp,
  createRateLimitService,
  hashRateLimitIdentifier,
  RATE_LIMIT_POLICIES,
  type RateLimitPreset,
} from "@/lib/rate-limit";

type Limiter = Parameters<typeof createRateLimitService>[0]["limiters"][RateLimitPreset];

function adapters(overrides: Partial<Record<RateLimitPreset, Limiter>> = {}) {
  return Object.fromEntries(
    Object.keys(RATE_LIMIT_POLICIES).map((key) => [key, overrides[key as RateLimitPreset] ?? null]),
  ) as Parameters<typeof createRateLimitService>[0]["limiters"];
}

function silentLogger() {
  return { warn() {}, error() {} };
}

function fixedWindow(limit: number, windowMs: number) {
  let now = 0;
  const buckets = new Map<string, { count: number; reset: number }>();
  return {
    advance(ms: number) {
      now += ms;
    },
    async limit(identifier: string) {
      const existing = buckets.get(identifier);
      const bucket =
        !existing || existing.reset <= now
          ? { count: 0, reset: now + windowMs }
          : existing;
      bucket.count += 1;
      buckets.set(identifier, bucket);
      return {
        success: bucket.count <= limit,
        limit,
        remaining: Math.max(0, limit - bucket.count),
        reset: Date.now() + (bucket.reset - now),
      };
    },
  };
}

test("requests pass below a limit, block above it, and reset after expiry", async () => {
  const limiter = fixedWindow(2, 1_000);
  const check = createRateLimitService({
    limiters: adapters({ authSignIn: limiter }),
    isProduction: true,
    hashIdentifier: async (_preset, identifier) => identifier,
    logger: silentLogger(),
  });

  assert.equal((await check("authSignIn", "203.0.113.4")).success, true);
  assert.equal((await check("authSignIn", "203.0.113.4")).success, true);
  const blocked = await check("authSignIn", "203.0.113.4");
  assert.equal(blocked.success, false);
  assert.equal(blocked.reason, "limited");

  limiter.advance(1_001);
  assert.equal((await check("authSignIn", "203.0.113.4")).success, true);
});

test("different users and anonymous IPs do not share buckets", async () => {
  const userLimiter = fixedWindow(1, 60_000);
  const ipLimiter = fixedWindow(1, 60_000);
  const check = createRateLimitService({
    limiters: adapters({ aiBurst: userLimiter, authSignIn: ipLimiter }),
    isProduction: true,
    hashIdentifier: async (_preset, identifier) => identifier,
    logger: silentLogger(),
  });

  assert.equal((await check("aiBurst", "user-a")).success, true);
  assert.equal((await check("aiBurst", "user-a")).success, false);
  assert.equal((await check("aiBurst", "user-b")).success, true);
  assert.equal((await check("authSignIn", "203.0.113.4")).success, true);
  assert.equal((await check("authSignIn", "203.0.113.4")).success, false);
  assert.equal((await check("authSignIn", "198.51.100.7")).success, true);
});

test("sensitive auth fails closed in production while authenticated AI fails open", async () => {
  const check = createRateLimitService({
    limiters: adapters(),
    isProduction: true,
    logger: silentLogger(),
  });

  const auth = await check("authSignUp", "203.0.113.5");
  assert.equal(auth.success, false);
  assert.equal(auth.reason, "unavailable");
  assert.equal((await check("aiBurst", "user-a")).success, true);
});

test("protection-service outages use each policy's documented failure mode", async () => {
  const unavailable = {
    async limit() {
      throw new Error("service unavailable");
    },
  };
  const check = createRateLimitService({
    limiters: adapters({ authEmailIp: unavailable, billing: unavailable }),
    isProduction: true,
    logger: silentLogger(),
  });

  assert.equal((await check("authEmailIp", "203.0.113.8")).reason, "unavailable");
  assert.equal((await check("billing", "user-a")).success, true);
});

test("Vercel's trusted client IP header wins and malformed values are ignored", () => {
  assert.equal(
    clientIp(
      new Headers({
        "x-vercel-forwarded-for": "203.0.113.9",
        "x-forwarded-for": "198.51.100.2",
      }),
    ),
    "203.0.113.9",
  );
  assert.equal(
    clientIp(new Headers({ "x-vercel-forwarded-for": "not-an-ip" })),
    "unknown",
  );
});

test("Redis identifiers are deterministic HMACs, not raw sensitive values", async () => {
  const raw = "person@example.com";
  const first = await hashRateLimitIdentifier("authEmailAddress", raw);
  const second = await hashRateLimitIdentifier("authEmailAddress", raw);
  const other = await hashRateLimitIdentifier("authEmailAddress", "other@example.com");

  assert.equal(first, second);
  assert.notEqual(first, other);
  assert.equal(first.includes(raw), false);
  assert.match(first, /^[a-f0-9]{64}$/);
});
