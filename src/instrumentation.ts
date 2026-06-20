import * as Sentry from "@sentry/nextjs";

import { isSentryEnabled, observabilityEnv } from "@/lib/observability/config";

/**
 * Server-side Sentry init. Next.js calls `register` once per server instance,
 * in both the Node.js and Edge runtimes — a single `Sentry.init` from
 * `@sentry/nextjs` handles whichever runtime is starting. No-ops entirely when
 * `NEXT_PUBLIC_SENTRY_DSN` is unset, matching the app's env-flagged convention.
 */
export async function register() {
  if (!isSentryEnabled()) return;

  Sentry.init({
    dsn: observabilityEnv.sentryDsn,
    // 100% of traces in dev, 10% in prod — tune up/down as traffic grows.
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
    // Cookd holds sensitive career data — never attach IP/headers/cookies.
    sendDefaultPii: false,
    beforeSend(event) {
      // Belt-and-suspenders: drop any request body/cookies that slipped in.
      if (event.request) {
        delete event.request.data;
        delete event.request.cookies;
        if (event.request.headers) delete event.request.headers.cookie;
      }
      return event;
    },
  });
}

// Forwards errors from Server Components, Route Handlers, and Server Actions.
// A no-op when Sentry isn't initialized, so it's safe to always export.
export const onRequestError = Sentry.captureRequestError;
