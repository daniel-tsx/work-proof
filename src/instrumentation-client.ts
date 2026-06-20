import * as Sentry from "@sentry/nextjs";
import posthog from "posthog-js";

import {
  isPostHogEnabled,
  isSentryEnabled,
  observabilityEnv,
} from "@/lib/observability/config";

/**
 * Client-side instrumentation, run before React hydrates. Both Sentry and
 * PostHog are set up here, each guarded by env presence so the bundle stays
 * inert until keys are set.
 */
if (isSentryEnabled()) {
  Sentry.init({
    dsn: observabilityEnv.sentryDsn,
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
    // No session replay and no PII — sensitive career data.
    sendDefaultPii: false,
  });
}

if (isPostHogEnabled()) {
  posthog.init(observabilityEnv.posthogKey as string, {
    // Same-origin reverse proxy (see next.config.ts); ui_host keeps links in
    // the PostHog toolbar pointing at the real dashboard.
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    // Only create person profiles for identified users — anonymous visitors
    // stay anonymous (cheaper + more private for sensitive career data).
    person_profiles: "identified_only",
    // Capture pageviews on History API changes (App Router navigations) and
    // pageleaves automatically — no manual route hook needed.
    capture_pageview: "history_change",
    capture_pageleave: true,
  });
}

// Instruments App Router navigations for tracing. Sentry owns this single
// export; PostHog captures pageviews via its own history autocapture.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
