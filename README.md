# Cookd

> Your private work memory — capture wins, goals, and learning, then turn them
> into career evidence for performance reviews, promotions, raises, resumes, and
> career conversations.

Cookd is a private work-memory tool for people who come back after a week or a
few weeks to save meaningful work — not a daily planner. Capture wins, goals, and
learning (the messy version in seconds) and Cookd keeps it structured as career
evidence: brag docs, performance-review drafts, promotion packets, resume
bullets, and more.

**Status:** MVP in active development.

## What it does

- **Universal Capture** — paste a messy recap and Cookd sorts it into reviewed
  win, goal, and learning drafts; nothing is saved until you confirm.
- **Goals & OKRs** — track what you're working toward and link the wins that
  prove progress; Pro adds AI goal-evidence analysis and review summaries.
- **Learning & skill growth** — log courses, books, and lessons as skill-growth
  evidence linked to wins; Pro adds AI learning-to-skill synthesis.
- **Capture wins** with light situation/action/result structure, impact category,
  metric, skills, people, and evidence links — organized by projects and review
  cycles.
- **AI Quick Capture** — paste a note, Slack message, or PR description and get a
  structured win draft to review.
- **Strengthen a win** — grounded AI coaching: a sharper summary, a tightened STAR
  rewrite, and what's missing — never invented.
- **Insights** — trends over time, category/skill distribution, evidence strength,
  and your capture streak.
- **Promotion prep** — map your wins onto a competency framework for a target
  level, see coverage and gaps, and save a readiness report.
- **Brag docs** — generate review drafts, promotion packets, resume bullets, and
  more; live Markdown preview, PDF export, and formatted copy.
- **Weekly reflection** — review recent wins and turn them into a manager update in
  one click, with gentle in-app capture nudges.

AI features use OpenAI's Responses API directly when `OPENAI_API_KEY` is set and
fall back to deterministic, no-network generation otherwise — the app is fully
usable with no key. Google Gemini remains an explicit rollback provider.
Routine work uses Luna; promotion-readiness analysis and full performance-review
or promotion packets use Terra with medium reasoning. Everything is grounded
only in your own work — never invented.

## Tech stack

- **Next.js 16** (App Router, Server Actions) + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (base-nova)
- **React Hook Form** + **Zod**
- **Drizzle ORM** + **PostgreSQL** (Neon-compatible, via `postgres`)
- **BetterAuth** (email/password)
- **OpenAI Responses API** (optional, direct via Vercel AI SDK; Google rollback) for AI flows; **react-markdown** for doc preview/export

## Getting started

```bash
pnpm install
cp .env.example .env        # then fill in DATABASE_URL + BETTER_AUTH_SECRET
pnpm db:push                # create tables in your database
pnpm db:seed                # optional: load demo data
pnpm dev
```

Open http://localhost:3000.

### Environment variables

| Variable              | Required    | Notes                                                    |
| --------------------- | ----------- | -------------------------------------------------------- |
| `DATABASE_URL`        | yes         | Postgres / Neon connection string.                       |
| `BETTER_AUTH_SECRET`  | yes         | Long random secret for session signing.                  |
| `BETTER_AUTH_URL`     | yes         | App base URL (e.g. `http://localhost:3000`).             |
| `NEXT_PUBLIC_APP_URL` | recommended | Client auth base URL (e.g. `http://localhost:3000`).     |
| `BETTER_AUTH_API_KEY` | no          | Connects the `@better-auth/infra` `dash()` plugin to the hosted Better Auth dashboard (analytics + audit logs). Unset → plugin is a no-op. Optional overrides: `BETTER_AUTH_API_URL`, `BETTER_AUTH_KV_URL`. |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical site URL for SEO (metadata base, sitemap, robots, OG). Unset → `https://www.cookd.work`. |
| `RESEND_API_KEY`      | production email auth | Sends password-reset / verification email; production sends fail closed when unset. Local logs contain no recipient or token. |
| `EMAIL_FROM`          | no          | Verified sender for auth email (default: Resend sandbox).  |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | production signup/reset | Public widget key for signup and password-reset requests; local development uses Cloudflare's test key when unset. |
| `TURNSTILE_SECRET_KEY` | production signup/reset | Server-only Siteverify secret; never expose with a `NEXT_PUBLIC_` prefix. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Enable Google sign-in. Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google`. |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | no | Set `true` to show the "Continue with Google" button. |
| `ADMIN_EMAIL`         | no          | Single email that unlocks the internal admin dashboard at `/admin`. Unset → `/admin` returns 404 for everyone. |
| `OPENAI_API_KEY`      | no          | Enables direct OpenAI Responses API calls; unset with no rollback key → deterministic generation. |
| `AI_PROVIDER`         | no          | Optional `openai` / `google` selector. Unset prefers OpenAI; Google is the rollback. |
| `OPENAI_MODEL_LUNA` / `OPENAI_MODEL_TERRA` | no | Override the two direct OpenAI model tiers. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | no | Optional Google rollback provider key. |
| `GEMINI_MODEL` / `GEMINI_MODEL_HIGH` | no | Optional Google rollback model overrides. |
| `LEMONSQUEEZY_API_KEY` | no         | Turns on Free/Pro billing. Unset → no plan limits, billing UI hidden. |
| `LEMONSQUEEZY_STORE_ID` | no        | Lemon Squeezy store id (required with the API key). |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | no  | Verifies webhook requests at `/api/billing/webhook`. |
| `LEMONSQUEEZY_VARIANT_PRO_MONTHLY` / `LEMONSQUEEZY_VARIANT_PRO_ANNUAL` | no | Pro variant ids (the upgrade/downgrade paths). |
| `NEXT_PUBLIC_SENTRY_DSN`   | no          | Turns on Sentry error + performance monitoring. Unset → no monitoring. |
| `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` | no | Source-map upload at build (CI). Only used when the auth token is set. |
| `NEXT_PUBLIC_POSTHOG_KEY`  | no          | Turns on PostHog product analytics (client + server). Unset → no events. |
| `NEXT_PUBLIC_POSTHOG_HOST` | no          | PostHog ingest host; default US (`https://us.i.posthog.com`). |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | production public auth | Rate limiting (granular auth, AI burst/daily, billing, webhook) + admin caching. Public auth fails closed in production when unavailable; lower-risk authenticated limits fail open. |

## Scripts

| Script             | Description                           |
| ------------------ | ------------------------------------- |
| `pnpm dev`         | Start the dev server.                 |
| `pnpm build`       | Production build.                     |
| `pnpm typecheck`   | `tsc --noEmit`.                       |
| `pnpm lint`        | ESLint.                               |
| `pnpm test:security` | Focused rate-limit, Turnstile, billing-quota, and entitlement tests. |
| `pnpm test:ai`     | Focused AI fallback/routing regression suite. |
| `pnpm test:email`  | Email template tests (escaping, links, text fallbacks). |
| `pnpm email:preview` | Render every email template to `.email-previews/` (nothing is sent). |
| `pnpm eval:ai`     | Opt-in live evaluation on sanitized fixtures (`RUN_AI_EVALS=true`). |
| `pnpm db:generate` | Generate SQL migrations from schema.  |
| `pnpm db:push`     | Push schema directly to the database. |
| `pnpm db:migrate`  | Run generated migrations.             |
| `pnpm db:studio`   | Open Drizzle Studio.                  |
| `pnpm db:seed`     | Seed demo data.                       |

## Documentation

Project docs live in [`docs/`](docs/README.md). Start with
[`docs/AGENT_START_HERE.md`](docs/AGENT_START_HERE.md) — current source of truth,
what to read first, and how to verify each system. Architecture and design-system
guides are in [`docs/features/`](docs/features). The current abuse-protection
matrix and launch tasks are in
[`docs/operations/SECURITY_ABUSE_PROTECTION.md`](docs/operations/SECURITY_ABUSE_PROTECTION.md).

## Billing

Optional **Free/Pro billing via Lemon Squeezy** (monthly + annual Pro, with
upgrade/downgrade, cancel/resume, and a customer portal). It's off until the
`LEMONSQUEEZY_*` env vars are set — until then the app runs with no plan limits.
See [`docs/features/BILLING.md`](docs/features/BILLING.md).

## Observability

Optional, env-flagged monitoring in three layers: **Sentry** (errors + tracing),
**PostHog** (product analytics, reverse-proxied through `/ingest`), and **Vercel**
Analytics + Speed Insights. All dormant until their keys are set, with a
conservative privacy posture (no session replay; identify by id + email only).
See [`docs/features/OBSERVABILITY.md`](docs/features/OBSERVABILITY.md).

## Future work

Capture integrations (Slack, Jira, GitHub, Google Calendar, Notion), team
workspaces, and email/push reminder delivery are intentionally **not** in the
MVP. The data model and AI layer are structured so they can be added later
without a rewrite — see [`docs/strategy/ROADMAP.md`](docs/strategy/ROADMAP.md).
