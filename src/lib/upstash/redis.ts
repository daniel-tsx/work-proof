import { Redis } from "@upstash/redis";

/**
 * Shared Upstash Redis client for rate limiting and lightweight caching.
 *
 * When `UPSTASH_REDIS_REST_URL`/`TOKEN` are unset, `redis` is `null`. Each
 * caller owns its failure policy: production public auth fails closed, while
 * lower-risk authenticated limits and caches fail open. The client is
 * REST-based, so it works in both the Node.js runtime (route handlers, Server
 * Actions) and the Next.js proxy runtime, and is safe in serverless (no
 * persistent connections).
 */
const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

/** Whether Upstash Redis is configured at all. */
export function isUpstashConfigured(): boolean {
  return Boolean(url && token);
}

export const redis = isUpstashConfigured()
  ? new Redis({ url: url!, token: token! })
  : null;
