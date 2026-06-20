import { after } from "next/server";
import { PostHog } from "posthog-node";

import { isPostHogEnabled, observabilityEnv } from "@/lib/observability/config";
import type { AnalyticsEvent } from "@/lib/observability/events";

let client: PostHog | null = null;

/**
 * Lazily-created posthog-node client, or null when PostHog is off. Tuned for
 * serverless: send each event immediately (`flushAt: 1`, `flushInterval: 0`)
 * rather than batching on a timer that may never fire before the function
 * freezes. Talks to the real ingest host — the `/ingest` proxy is browser-only.
 */
function getClient(): PostHog | null {
  if (!isPostHogEnabled()) return null;
  if (!client) {
    client = new PostHog(observabilityEnv.posthogKey as string, {
      host: observabilityEnv.posthogHost,
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return client;
}

/**
 * Records a domain event from the server, keyed by the user's id so it merges
 * with the client-side `identify(id)`. No-ops when PostHog is off. The send is
 * deferred with `after()` so it runs after the response — analytics never adds
 * latency to, or breaks, the user's request.
 */
export function captureServer(
  event: AnalyticsEvent,
  distinctId: string,
  properties?: Record<string, unknown>,
): void {
  const ph = getClient();
  if (!ph) return;

  const send = async () => {
    try {
      ph.capture({ distinctId, event, properties });
      await ph.flush();
    } catch {
      // Analytics must never surface as an app error.
    }
  };

  try {
    after(send);
  } catch {
    // Called outside a request scope — fall back to fire-and-forget.
    void send();
  }
}
