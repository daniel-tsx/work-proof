# Observability & Analytics

Status: **current** · Last verified: **2026-06-20** (against code at this commit)

How Cookd is monitored: three complementary, **fully optional** layers that stay
dormant until their keys are set — the same env-flagged pattern as billing/AI.
With everything unset the app runs with no monitoring and the SDKs never
initialize, so local dev and the committed repo send nothing.

## Responsibility split (no overlap)

| Layer | Owns | Package | Turned on by |
| --- | --- | --- | --- |
| **Sentry** | Errors / exceptions + light performance tracing (client, server, edge) | `@sentry/nextjs` | `NEXT_PUBLIC_SENTRY_DSN` |
| **PostHog** | Product analytics — pageviews, autocapture, domain conversion events | `posthog-js` + `posthog-node` | `NEXT_PUBLIC_POSTHOG_KEY` |
| **Vercel** | Traffic + Core Web Vitals | `@vercel/analytics`, `@vercel/speed-insights` | Deploying on Vercel (no key) |

Session replay is **off** on both Sentry and PostHog by design.

## Privacy posture (conservative)

Cookd holds sensitive career data (wins, review drafts, salary-ish context), so:

- **No session replay** anywhere.
- **Identify by id + email only** — `posthog.identify(id, { email })` and
  `Sentry.setUser({ id, email })` from the authed layout; anonymous on
  marketing/auth routes. `posthog.reset()` on sign-out.
- **Sentry `sendDefaultPii: false`** + a `beforeSend` that strips request
  body/cookies. PostHog uses `person_profiles: "identified_only"`.

## Where it lives

| Concern | File |
| --- | --- |
| Env flags (`isSentryEnabled` / `isPostHogEnabled`) | `src/lib/observability/config.ts` |
| Event-name registry | `src/lib/observability/events.ts` |
| Server event helper (`captureServer`) | `src/lib/observability/posthog-server.ts` |
| Server/edge Sentry init + `onRequestError` | `src/instrumentation.ts` |
| Client Sentry + PostHog init + `onRouterTransitionStart` | `src/instrumentation-client.ts` |
| PostHog provider | `src/components/providers.tsx` |
| User identify | `src/components/app/identify-user.tsx` (rendered in `(app)/layout.tsx`) |
| Global error boundary | `src/app/global-error.tsx` (+ capture in `(app)/error.tsx`) |
| Proxy rewrites + `withSentryConfig` | `next.config.ts` |
| Vercel widgets | `src/app/layout.tsx` |

### Coexistence note
Sentry and PostHog both live in `instrumentation-client.ts`. Only one
`onRouterTransitionStart` can be exported, so **Sentry owns it**
(`Sentry.captureRouterTransitionStart`) and **PostHog captures pageviews via its
own history autocapture** (`capture_pageview: "history_change"`).

## PostHog reverse proxy

The browser sends events to the same-origin path **`/ingest`**, which
`next.config.ts` rewrites to PostHog Cloud (`us-assets.i.posthog.com` for static
assets, `us.i.posthog.com` for ingest). This dodges tracking blockers that filter
by destination host. `skipTrailingSlashRedirect: true` is required for PostHog's
trailing-slash requests to survive the proxy. **EU Cloud:** swap the two rewrite
destinations to `eu-assets` / `eu.i.posthog.com` and set `NEXT_PUBLIC_POSTHOG_HOST`
to `https://eu.i.posthog.com`. Server-side `posthog-node` talks to the real
ingest host, not the proxy.

## Event taxonomy

Pageviews/pageleaves + autocapture are automatic client-side. Domain conversions
are captured **server-side** (reliable, not ad-blockable) from server actions via
`captureServer(event, userId, props?)`, keyed by `user.id` so they merge with the
client identity. Names live in `src/lib/observability/events.ts`.

| Event | Emitted from | Props |
| --- | --- | --- |
| `win_created` | `actions/wins.ts` `createWin` | — |
| `quick_capture_used`, `backfill_drafted`, `capture_drafted`, `win_coached` | capture/win actions | `source` + safe AI operations metadata |
| `brag_doc_generated`, `reflection_generated` | `actions/generated-docs.ts` | `format`, `source` + safe AI operations metadata |
| `goal_evidence_analyzed`, `goal_summary_generated`, `goal_evidence_mapped`, `learning_synthesized` | goal/learning actions | `source` + safe AI operations metadata |
| `review_cycle_created` | `actions/review-cycles.ts` | — |
| `project_created` | `actions/projects.ts` | — |
| `prep_readiness_run` | `actions/readiness.ts` | `source`, `track`, `level` + safe AI operations metadata |
| `subscription_updated` | `billing/webhook.ts` (rolls up lifecycle events) | `event_name` |

AI operations metadata is limited to feature, provider/model/tier, reasoning
effort, success/fallback status, latency, finish reason, token counts, retry cap,
and a coarse error category. Prompts, generated text, and raw provider errors are
never attached. Defined-but-not-yet-instrumented (extend when needed):
`win_updated`, `win_deleted`, `checkout_started`, `ai_quota_blocked`.

### Adding an event
1. Add the name to `ANALYTICS_EVENTS` in `events.ts`.
2. Call `captureServer(ANALYTICS_EVENTS.yourEvent, user.id, { …props })` in the
   relevant server action. The send is deferred with `after()`, so it never adds
   latency to the user's request.

## Source maps (Sentry)

`withSentryConfig` uploads source maps at build time **only** when
`SENTRY_AUTH_TOKEN` (+ `SENTRY_ORG`, `SENTRY_PROJECT`) are set — set these as CI
secrets, not in local dev. `@sentry/cli` is allowlisted in `package.json`
(`pnpm.onlyBuiltDependencies`) so its binary builds for the upload.

## CSP note

The app currently has **no Content-Security-Policy** (see `next.config.ts`), so
nothing blocks the SDKs. If a CSP is added later, allowlist Sentry's ingest (or
the `/monitoring` tunnel) and the same-origin `/ingest` PostHog proxy.

## Verifying

- **No-key path (default):** `pnpm dev`, load the app — no console errors and no
  requests to `/ingest`, PostHog, or Sentry. The SDK chunks load but stay inert.
- **Live path:** set `NEXT_PUBLIC_POSTHOG_KEY` + `NEXT_PUBLIC_SENTRY_DSN` in
  `.env.local`, then confirm `/ingest` pageview requests fire, `identify` runs on
  the authed layout, and a thrown error reaches the Sentry dashboard.
