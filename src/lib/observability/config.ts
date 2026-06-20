/**
 * Observability configuration, read once from the environment. Every value is
 * optional — analytics and error monitoring are fully optional features, the
 * same way billing is (see `lib/billing/config.ts`). When a key is absent the
 * matching integration no-ops everywhere: no client SDK init, no events sent,
 * no errors captured. Nothing is committed; set these to turn each layer on.
 *
 * `NEXT_PUBLIC_*` vars are inlined into the client bundle at build time, so the
 * literal `process.env.NEXT_PUBLIC_…` reads must stay here for the values to be
 * available in the browser.
 */
export const observabilityEnv = {
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  // Ingest host for PostHog Cloud (US by default). Used server-side by
  // posthog-node; the browser talks to the `/ingest` reverse proxy instead.
  posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
};

/** Sentry is "on" only when a DSN is present. */
export function isSentryEnabled(): boolean {
  return Boolean(observabilityEnv.sentryDsn);
}

/** PostHog is "on" only when a project key is present. */
export function isPostHogEnabled(): boolean {
  return Boolean(observabilityEnv.posthogKey);
}
