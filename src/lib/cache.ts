import { redis } from "@/lib/upstash/redis";

/**
 * Tiny read-through cache over Upstash Redis. Only for **non-sensitive,
 * cross-account** data that's expensive to compute and fine to serve slightly
 * stale (e.g. admin platform-wide aggregates). Never cache owner-scoped private
 * data here — keys are global, so a per-user value would leak across users.
 *
 * Fails open: when Upstash isn't configured, `cached()` just runs `fn()`.
 * Upstash auto-serializes JSON, so values must be JSON-safe (no `Date` objects).
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fn: () => Promise<T>,
): Promise<T> {
  if (!redis) return fn();

  // A cache outage must never break the underlying read: on any Redis error we
  // fall through to a live computation (and best-effort repopulate).
  try {
    const hit = await redis.get<T>(key);
    if (hit !== null && hit !== undefined) return hit;
  } catch (error) {
    console.error(`[cache] read failed for "${key}", computing live:`, error);
    return fn();
  }

  const fresh = await fn();
  try {
    await redis.set(key, fresh, { ex: ttlSeconds });
  } catch (error) {
    console.error(`[cache] write failed for "${key}":`, error);
  }
  return fresh;
}

/** Drops a cached entry so the next read recomputes. No-op when Upstash is off. */
export async function invalidate(key: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.del(key);
  } catch (error) {
    console.error(`[cache] invalidate failed for "${key}":`, error);
  }
}
