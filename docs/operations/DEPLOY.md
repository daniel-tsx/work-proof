# Cookd — Deployment Runbook

Status: **current** · Last verified: **2026-06-21** (against code at this commit)

How to deploy Cookd to production. Target stack: **Vercel** (app) + **Neon**
(Postgres). The app is wired and documented for Vercel — Vercel Analytics +
Speed Insights are in the code and no-op anywhere else, and the Sentry
`tunnelRoute` / PostHog `/ingest` rewrite assume it. DNS/domain steps live in
[`../architecture/cloudflare-review.md`](../architecture/cloudflare-review.md);
this doc is the app + database + env runbook.

## Runtime constraints (why Vercel/Node, not edge)

- Next.js 16 App Router with **Server Actions**. Not edge-compatible: uses
  `node:crypto`, the `postgres-js` TCP driver, and BetterAuth; the billing
  webhook pins `runtime = "nodejs"` (`src/app/api/billing/webhook/route.ts`).
  Deploy to a **Node** runtime (Vercel serverless functions, or `pnpm start` on
  a Node host like Railway).
- No deploy config in-repo (no `vercel.json` / `Dockerfile` / `.nvmrc`). Vercel
  auto-detects Next.js; pin the Node version explicitly (see below).

## Prerequisites

| Need | Notes |
| --- | --- |
| Neon project | Get **both** connection strings: **pooled** (`...-pooler...`) for runtime, **direct** (non-pooler) for migrations. |
| Vercel account | Framework auto-detected; build `next build`, install `pnpm install`. |
| `BETTER_AUTH_SECRET` | Generate: `openssl rand -base64 32`. |
| Resend (strongly recommended) | Without it, password-reset / verification links only print to the server console — account recovery is broken in prod. |
| Upstash Redis (strongly recommended) | Without it, rate limiting **fails open** on serverless (no auth/AI/webhook protection). |

## Required environment variables (Production scope)

| Var | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** string (`...-pooler...`, `?sslmode=require`). Matches the app's `prepare:false` (pgbouncer) setting. |
| `BETTER_AUTH_SECRET` | The `openssl rand -base64 32` output. |
| `BETTER_AUTH_URL` | Real prod origin, e.g. `https://cookd.work`. BetterAuth derives trusted origins from this — a wrong value breaks sign-in cookies. |
| `NEXT_PUBLIC_APP_URL` | Same prod origin. |

Everything else is optional / feature-flagged — see the env tables in
[`../../README.md`](../../README.md) and
[`../AGENT_START_HERE.md`](../AGENT_START_HERE.md).

## Optional integrations — what to turn on at launch

| Tier | Service | Vars |
| --- | --- | --- |
| Strongly recommended | Resend | `RESEND_API_KEY`, `EMAIL_FROM` (verified `@cookd.work` sender) |
| Strongly recommended | Upstash | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Recommended | Google Gemini | `GOOGLE_GENERATIVE_AI_API_KEY` (else AI falls back to templates); optional `GEMINI_MODEL`, `GEMINI_MODEL_HIGH` |
| Optional | Lemon Squeezy | `LEMONSQUEEZY_*` (all 5); webhook URL `<APP_URL>/api/billing/webhook` |
| Optional | Sentry + PostHog | `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY` (+ `SENTRY_AUTH_TOKEN` as a **build** var for source maps) |
| Optional | Google OAuth | `GOOGLE_CLIENT_ID/SECRET`, `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`; redirect URI `<APP_URL>/api/auth/callback/google` |
| Optional | Admin | `ADMIN_EMAIL` (your account email); else `/admin` 404s |
| Optional | Better Auth Dashboard | `BETTER_AUTH_API_KEY` (hosted analytics/audit via `@better-auth/infra` `dash()`); no-op until set. Overrides: `BETTER_AUTH_API_URL`, `BETTER_AUTH_KV_URL` |

## Steps

1. **Deploy from `main`.** Verify locally first (no test suite — this is the gate):
   ```bash
   pnpm install && pnpm typecheck && pnpm lint && pnpm build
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
   reads the `packageManager` pin for pnpm. Set **Node 20.x or 22.x** in Project
   Settings (Next 16 requires Node ≥ 20.9; repo has no `.nvmrc`). Set the
   **Function Region** near your Neon region to cut DB latency.
4. **Set the required env vars** (table above) in the Production scope, then
   deploy.
5. **Domain + DNS.** Follow Phase 1 of
   [`../architecture/cloudflare-review.md`](../architecture/cloudflare-review.md)
   (Cloudflare DNS-only, DNSSEC, SPF/DKIM/DMARC for Resend, apex canonical + www
   301). After the domain is live, set `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL`
   to it and redeploy.

## Production gotchas

1. **Email is the silent breaker.** No `RESEND_API_KEY` → reset/verification
   links go to console only. Set it with a verified domain sender (not the
   `onboarding@resend.dev` sandbox default).
2. **Rate limiting needs Upstash on serverless** — in-memory limiting doesn't
   survive Vercel functions; without Upstash the limiters allow everything.
3. **Migrations are manual** — they don't run on deploy. Run `pnpm db:migrate`
   before flipping DNS and on every schema change.
4. **Pooled vs direct Neon URL** — pooled for `DATABASE_URL` (runtime), direct
   for `db:migrate`.
5. **`BETTER_AUTH_URL` must equal the real origin** — it has no explicit
   `trustedOrigins`, so it derives them from `baseURL`.
6. **If you enable Cloudflare proxy (orange cloud):** SSL mode must be **Full
   (strict)**, and preview deploys (`*.vercel.app`) bypass CF rules — see
   [`cloudflare-review.md` §9](../architecture/cloudflare-review.md).

## Post-deploy verification

- Sign up → confirm verification email arrives (Resend dashboard) and sign-in
  works.
- Create a win; run Quick Capture / Strengthen (confirms
  `GOOGLE_GENERATIVE_AI_API_KEY` or the deterministic fallback).
- Hit `/api/auth/sign-in` several times fast → expect a `429` (confirms Upstash
  is live).
- If billing is on: trigger a Lemon Squeezy test event → confirm the webhook
  `200`s and updates the plan.

## Alternative host: Railway

Works (`pnpm build` → `pnpm start`; Next respects the `PORT` env), but adds
manual build/start/Node config, drops the auto-activated Vercel Analytics +
Speed Insights, and has no native per-PR previews. Since the DB is Neon (not
Railway Postgres), Railway adds nothing this app needs — keep it as a fallback
host only.
