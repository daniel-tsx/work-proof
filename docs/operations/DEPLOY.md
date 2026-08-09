# Cookd — Deployment Runbook

Status: **current** · Last verified: **2026-08-09** (Next.js 16.3 runtime configuration; no production infrastructure changed)

How to deploy Cookd to production. Target stack: **Vercel** (app) + **Neon**
(Postgres). The app is wired and documented for Vercel — Vercel Analytics +
Speed Insights are in the code and no-op anywhere else, and the Sentry
`tunnelRoute` / PostHog `/ingest` rewrite assume it. DNS/domain steps live in
[`../architecture/cloudflare-review.md`](../architecture/cloudflare-review.md);
this doc is the app + database + env runbook.

## Runtime constraints (why Vercel/Node, not edge)

- Next.js 16 App Router with **Server Actions**. Not edge-compatible: uses
  `node:crypto`, the `postgres-js` TCP driver, and BetterAuth. The project uses
  Next's default **Node** runtime; Cache Components does not allow route-level
  `runtime`/`dynamic` exports. The billing webhook remains request-time because
  it is a `POST`, and the cron because it reads the request authorization
  header. Deploy on Vercel serverless functions or a Node host like Railway.
- The only deploy config in-repo is `vercel.json` — one daily **Cron**
  (`/api/cron/capture-reminders`, see the reminder cron row below); no
  `Dockerfile` / `.nvmrc`. `package.json#engines` is the runtime source of truth:
  Node `^20.20.0 || >=22.22.0` (the stricter floor comes from `posthog-node`).

## Prerequisites

| Need | Notes |
| --- | --- |
| Neon project | Get **both** connection strings: **pooled** (`...-pooler...`) for runtime, **direct** (non-pooler) for migrations. |
| Vercel account | Framework auto-detected; build `next build`, install `pnpm install`. |
| `BETTER_AUTH_SECRET` | **Required in prod.** Generate with `openssl rand -base64 32` — or, without openssl: `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. A missing/default secret 500s every `/api/auth/*` route (see gotchas). |
| Resend | **Required for production email auth.** Without it, reset/verification sends fail closed; production never prints auth links or recipients. |
| Upstash Redis | **Required for public production auth.** Auth limiters fail closed when it is missing/unavailable; lower-risk authenticated limiters intentionally fail open. |
| Cloudflare Turnstile | **Required for production signup and reset requests.** Create separate preview/production widgets and hostname restrictions. Turnstile does not require proxying the zone. |

## Required environment variables (Production scope)

| Var | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** string (`...-pooler...`, `?sslmode=require`). Matches the app's `prepare:false` (pgbouncer) setting. |
| `BETTER_AUTH_SECRET` | A long random secret (`openssl rand -base64 32`, or the Node one-liner in Prerequisites). Set once and keep stable — rotating it invalidates all sessions. Unset → Better Auth throws on the default secret and **every `/api/auth/*` route returns 500**. |
| `BETTER_AUTH_URL` | Real prod origin, e.g. `https://cookd.work`. BetterAuth derives trusted origins from this — a wrong value breaks sign-in cookies. |
| `NEXT_PUBLIC_APP_URL` | Same prod origin. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST credentials. Server-side auth limiting fails closed without a valid pair. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public widget key for signup and password-reset requests. |
| `TURNSTILE_SECRET_KEY` | Server-only Siteverify secret for the same widget. |
| `RESEND_API_KEY` / `EMAIL_FROM` | Transactional email credentials and a verified sender for recovery/verification. |

Everything else is optional / feature-flagged — see the env tables in
[`../../README.md`](../../README.md) and
[`../AGENT_START_HERE.md`](../AGENT_START_HERE.md).
For AI activation and rollback, follow
[`AI_PROVIDER_ROLLOUT.md`](AI_PROVIDER_ROLLOUT.md).

## Optional integrations — what to turn on at launch

| Tier | Service | Vars |
| --- | --- | --- |
| Required for public email auth | Resend | `RESEND_API_KEY`, `EMAIL_FROM` (verified `@cookd.work` sender) |
| Required for public auth | Upstash | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Required for signup/reset requests | Cloudflare Turnstile | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, server-only `TURNSTILE_SECRET_KEY` |
| Recommended | OpenAI | `OPENAI_API_KEY` (direct Responses API; else AI falls back); optional `OPENAI_MODEL_LUNA`, `OPENAI_MODEL_TERRA` |
| Rollback only | Google Gemini | `AI_PROVIDER=google` + `GOOGLE_GENERATIVE_AI_API_KEY`; optional `GEMINI_MODEL`, `GEMINI_MODEL_HIGH` |
| Optional | Lemon Squeezy | `LEMONSQUEEZY_*` (all 5); webhook URL `<APP_URL>/api/billing/webhook` |
| Optional | Sentry + PostHog | `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY` (+ `SENTRY_AUTH_TOKEN` as a **build** var for source maps) |
| Optional | Google OAuth | `GOOGLE_CLIENT_ID/SECRET`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`; redirect URI `<APP_URL>/api/auth/callback/google` |
| Optional | Admin | `ADMIN_EMAIL` (your account email); else `/admin` 404s |
| Optional | Better Auth Dashboard | `BETTER_AUTH_API_KEY` (hosted analytics/audit via `@better-auth/infra` `dash()`); no-op until set. Overrides: `BETTER_AUTH_API_URL`, `BETTER_AUTH_KV_URL` |
| Optional | Capture-reminder cron | `CRON_SECRET` authorizes `vercel.json`'s daily `/api/cron/capture-reminders`; sending also needs `RESEND_API_KEY`. **Leave `CRON_SECRET` unset to keep reminder emails off** — the feature is built but held dormant pre-launch. |

## Steps

1. **Deploy from `main`.** Verify locally first:
   ```bash
   pnpm install && pnpm test:security && pnpm test:ai && pnpm typecheck && pnpm lint && pnpm build
   ```
2. **Run migrations against Neon.** They do **not** run during `next build` — run
   them manually before launch and on every schema change. Use the **direct**
   (non-pooler) Neon URL for DDL:
   ```bash
   # DATABASE_URL temporarily = Neon DIRECT connection string
   pnpm db:migrate
   ```
   Do **not** run `pnpm db:seed` against production (it loads the demo account).
3. **Create the Vercel project.** Import the repo; it auto-detects Next.js and
   reads the `packageManager` pin for pnpm. Set **Node 22.x** in Project Settings
   and verify it resolves to at least 22.22 (Node 20 must be at least 20.20).
   Keep this aligned with `package.json#engines`. Set the **Function Region**
   near your Neon region to cut DB latency.
4. **Set the required env vars** (table above) in the Production scope, then
   deploy.
5. **Domain + DNS.** Follow Phase 1 of
   [`../architecture/cloudflare-review.md`](../architecture/cloudflare-review.md)
   (Cloudflare DNS-only, DNSSEC, SPF/DKIM/DMARC for Resend, apex canonical + www
   301). After the domain is live, set `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL`
   to it and redeploy.

## Production gotchas

1. **Email auth deliberately fails closed.** No `RESEND_API_KEY` means reset /
   verification sends fail rather than leaking links to production logs. Set a
   verified-domain sender (not the `onboarding@resend.dev` sandbox default).
2. **Public auth deliberately depends on Upstash in production.** Missing or
   unavailable credentials produce a temporary `503`; authenticated AI/billing
   limits and the signed webhook fail open behind their independent controls.
3. **Migrations are manual** — they don't run on deploy. Run `pnpm db:migrate`
   before flipping DNS and on every schema change.
4. **Pooled vs direct Neon URL** — pooled for `DATABASE_URL` (runtime), direct
   for `db:migrate`.
5. **`BETTER_AUTH_URL` must equal the real origin** — it has no explicit
   `trustedOrigins`, so it derives them from `baseURL`.
6. **If you enable Cloudflare proxy (orange cloud):** SSL mode must be **Full
   (strict)**, and preview deploys (`*.vercel.app`) bypass CF rules — see
   [`cloudflare-review.md` §9](../architecture/cloudflare-review.md).
7. **A missing `BETTER_AUTH_SECRET` 500s *all* auth.** Better Auth refuses the
   default secret in production and throws, so every `/api/auth/*` route — even
   cookieless `get-session` — returns `500` with an empty body. This is the most
   common "deployed but sign-in/auth is broken" cause. Fix: set the secret and
   redeploy. (Reproduced live on cookd.work: `get-session` `500` → set secret →
   `200`.)
8. **Env-var changes need a redeploy.** Vercel applies env changes only to the
   *next* deployment, not the running one. After adding/editing any var
   (`BETTER_AUTH_SECRET`, `BETTER_AUTH_API_KEY`, etc.), trigger a redeploy.
9. **Turnstile has two required keys.** A missing site key leaves the signup /
   reset UI unavailable; a missing or invalid secret makes server verification
   fail. Use separate preview/production widgets and restrict production
   hostnames in Cloudflare.

### Connecting the Better Auth dashboard (`dash()`)

The hosted dashboard (dash.better-auth.com) probes `<APP_URL>/api/auth/dash/config`
to confirm the plugin. It connects only when **all three** hold:

1. `BETTER_AUTH_SECRET` is set (otherwise auth 500s and the probe never reaches
   the plugin — gotcha 7).
2. `BETTER_AUTH_API_KEY` (copied from the dashboard onboarding) is set.
3. You've **redeployed** since setting them (gotcha 8), then click *Retry
   connection*.

Diagnose by curling the endpoint:

| `/api/auth/dash/config` returns | Meaning |
| --- | --- |
| `200` | Connected — key matches, auth healthy. |
| `401 {"message":"Invalid API key"}` | Auth works; `BETTER_AUTH_API_KEY` is missing or wrong. |
| `500` (empty body) | Auth handler is crashing — almost always a missing `BETTER_AUTH_SECRET` (gotcha 7). |

## Post-deploy verification

- `GET <APP_URL>/api/auth/get-session` → `200` with body `null` (a `500` means
  `BETTER_AUTH_SECRET` is missing — gotcha 7). If using the dashboard,
  `GET <APP_URL>/api/auth/dash/config` → `200`.
- Sign up → confirm the Turnstile state completes, the verification email
  arrives (Resend dashboard), and sign-in works. Request one password reset and
  confirm the generic response plus a single Resend delivery.
- Create a win; run Quick Capture / Strengthen (confirms `OPENAI_API_KEY` or
  the deterministic fallback; the admin system page shows the selected model).
- Exercise the documented preview-only limit checks in
  [`SECURITY_ABUSE_PROTECTION.md`](SECURITY_ABUSE_PROTECTION.md); confirm `429`,
  `Retry-After`, and `RateLimit-*` without brute-forcing a real account.
- If billing is on: trigger a Lemon Squeezy test event → confirm the webhook
  `200`s and updates the plan.

## Alternative host: Railway

Works (`pnpm build` → `pnpm start`; Next respects the `PORT` env), but adds
manual build/start/Node config, drops the auto-activated Vercel Analytics +
Speed Insights, and has no native per-PR previews. Since the DB is Neon (not
Railway Postgres), Railway adds nothing this app needs — keep it as a fallback
host only.
