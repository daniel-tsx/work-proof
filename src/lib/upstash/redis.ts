import { Redis } from "@upstash/redis";

/**
 * Shared Upstash Redis client for rate limiting and lightweight caching.
 *
 * Upstash is fully optional — like billing, Sentry, and PostHog, the app works
 * with no keys. When `UPSTASH_REDIS_REST_URL`/`TOKEN` are unset, `redis` is
 * `null` and every consumer fails open (rate limiters allow, caches pass
 * through). The client is REST-based, so it works in both the Node.js runtime
 * (route handlers, Server Actions) and the Next.js proxy runtime, and is safe
 * in serverless (no persistent connections).
 */
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;

/** Whether Upstash Redis is configured at all. */
export function isUpstashConfigured(): boolean {
  return Boolean(url && token);
}

export const redis = isUpstashConfigured()
  ? new Redis({ url: url!, token: token! })
  : null;
