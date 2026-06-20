import * as Sentry from "@sentry/nextjs";

import { isSentryEnabled, observabilityEnv } from "@/lib/observability/config";

/**
 * Client-side instrumentation, run before React hydrates. Sentry is set up here;
 * PostHog is initialized in this same file (see the PostHog task). Everything is
 * guarded by env presence so the bundle stays inert until keys are set.
 */
if (isSentryEnabled()) {
  Sentry.init({
    dsn: observabilityEnv.sentryDsn,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
    // No session replay and no PII — sensitive career data.
    sendDefaultPii: false,
  });
}

// Instruments App Router navigations for tracing. Sentry owns this single
// export; PostHog captures pageviews via its own history autocapture.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
