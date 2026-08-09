# Agent Start Here

Status: **current** · Last verified: **2026-07-13** (a daily capture-reminder
**email cron** exists but is dormant/unreleased pre-launch)

The single onboarding doc for AI-agent sessions on Cookd. Read this first,
every session. It tells you what is true *now*, what to read, and how to verify.
**If this doc and the code disagree, the code wins** — fix the code-aligned fact
here and note it in your summary.

## Read order

1. **This file** — current truth + where to look.
2. [`AGENTS.md`](../AGENTS.md) — the project operating guide: identity,
   task→docs matrix, quality standards, guardrails. The agent system around it
   (knowledge map, quality bar, playbooks, reusable prompts, skill specs) lives
   in [`agents/`](agents/), [`agent-prompts/`](agent-prompts/README.md), and
   [`skills/`](skills/README.md).
3. [`README.md`](../README.md) — setup, scripts, env vars.
4. [`docs/features/ARCHITECTURE.md`](features/ARCHITECTURE.md) — how the app is
   put together and where future work plugs in.
5. [`docs/features/DESIGN_SYSTEM.md`](features/DESIGN_SYSTEM.md) — **only** for
   UI / page / styling work (tokens, shadcn config, base-ui conventions).
6. [`docs/README.md`](README.md) — the docs index + maintenance rules.

Then read the feature doc(s) for the area you're touching, if any exist.

## Product truth (what Cookd is)

A private, single-user tool to capture work **wins** continuously and turn them
into career evidence (brag docs / performance-review drafts / promotion packets /
resume bullets / etc.). Status: **MVP in active development.**

Core objects: **wins** (situation/action/result + impact category, metric,
skills, people, evidence links) organized by **projects** and **review cycles**,
plus generated **brag docs**. The **work-memory** layer adds owner-scoped
**goals** (`/goals`, personal goals/OKRs) and **learning entries** (`/learning`,
a skill-growth log), both able to link the wins that are evidence for them.

AI-assisted capabilities (OpenAI by default when keyed, deterministic fallback
otherwise; Google retained for rollback):
**Universal Capture** (`/capture`, one messy recap → reviewed win / goal /
learning drafts), **Quick Capture** (`/wins/quick`, text → structured win draft), **Strengthen a
win** (AI coaching on the win detail page), **Insights** (`/insights`, trends/
themes/streak), **Promotion prep** (`/prep`, competency gap analysis against the
default Cookd rubric or a saved **custom rubric** managed at `/rubrics`),
**Weekly reflection** (`/reflect`, recent wins → one-click status update), and
brag-doc **live preview + PDF/formatted export**. Review-cycle detail doubles as
a prep command center (readiness + review-draft CTAs).

Optional **Free/Pro billing via Lemon Squeezy** (off until the `LEMONSQUEEZY_*`
env vars are set) — checkout, upgrade/downgrade, cancel/resume, customer portal,
a signature-verified webhook, and plan gating. See
[`features/BILLING.md`](features/BILLING.md). Public **pricing** is marketed at
`/pricing` (prices sourced from `src/lib/billing/plans.ts`); public **legal**
pages live at `/terms`, `/privacy`, and `/refund-policy`.

An internal **admin dashboard** at `/admin`, gated to a single `ADMIN_EMAIL`
(no DB role), provides cross-account analytics, user + subscriber management,
and ops tools (billing-events log, system/config health). See
[`features/ADMIN.md`](features/ADMIN.md).

**No released** teams, sharing, third-party capture integrations, or
notification/email-reminder delivery — out of MVP scope by design. (Internal
note: a daily capture-reminder **email cron** *is* built in code — `vercel.json`
+ `/api/cron/capture-reminders` + `src/lib/reminders.ts` — but stays
dormant/unreleased for the pre-launch MVP: it's inert unless `CRON_SECRET` +
`RESEND_API_KEY` are set. Public docs still describe it as not shipped.)

## Stack truth (verified from config/code)

| Layer | Truth | Source |
| --- | --- | --- |
| Framework | Next.js **16.3.0**, App Router, Server Components + Server Actions. Turbopack builds. Cache Components + Partial Prefetching are **on**; private data stays request-time behind Suspense — see [`architecture/instant-navigation-review.md`](architecture/instant-navigation-review.md) | `next.config.ts`, `src/app/**` |
| Language | **TypeScript 7.0.2** (`pnpm typecheck`) alongside TypeScript 6.0.3 compatibility tooling for ESLint + `next build` — both installed on purpose, see [`operations/TYPESCRIPT.md`](operations/TYPESCRIPT.md). React **19.2.8** | `package.json` |
| Styling | Tailwind **v4** + shadcn/ui style **`base-nova`** via `@base-ui/react` (uses `render` props, **not** Radix `asChild`); lucide icons; CSS variables, neutral base. **"Editorial Archive" signature:** Fraunces serif display (`next/font`), brass accent token, grain/letterpress/ledger utilities | `components.json`, `src/app/globals.css`, [`DESIGN_SYSTEM.md`](features/DESIGN_SYSTEM.md) |
| Motion | **GSAP** + `@gsap/react` (`Reveal`, `Counter` primitives); the landing's "A Year, Kept" timeline (`Spine`/`MonthMarker`/`CaptureCard`) with a scroll-drawn spine (`.wp-spine-progress`). The old 3D hero seal (R3F/three) was removed 2026-07-02. | `src/components/motion/**`, `src/components/marketing/timeline.tsx` |
| Forms | React Hook Form 7 + `@hookform/resolvers` + **Zod 4** | `src/components/**`, `src/lib/validators/**` |
| DB | **PostgreSQL** via `postgres` (postgres-js) + **Drizzle ORM** 0.45; `casing: "snake_case"`; `prepare: false` for Neon pgbouncer; btree indexes on owner-scoping columns (`user_id`, `(user_id, win_date)`, FK columns) — migration `0002` | `src/db/index.ts`, `drizzle.config.ts`, `src/db/schema/*.ts` |
| Auth | **BetterAuth** 1.6.26, Drizzle adapter (`provider: "pg"`); plugins: `@better-auth/infra` 0.3.7 `dash()` (hosted dashboard/analytics, no-op until `BETTER_AUTH_API_KEY` set) then `nextCookies()` last. Email/password **+ password reset + email verification** (soft: sent on sign-up, in-app nudge, sign-in not blocked) **+ env-gated Google**. Auth mail via `src/lib/email.ts` (Resend when keyed, console fallback) | `src/lib/auth.ts`, `auth-client.ts`, `email.ts` |
| AI | **Vercel AI SDK** (`ai` + direct `@ai-sdk/openai`) → **OpenAI Responses API** with `store:false`; routine flows use `gpt-5.6-luna`, while promotion readiness and performance-review/promotion-packet generation use `gpt-5.6-terra` with medium reasoning (both overridable). Google Gemini is retained as an explicit rollback provider, and every flow has a deterministic fallback. | `src/lib/ai/*`, [`AI.md`](features/AI.md) |
| Markdown | `react-markdown` + `remark-gfm` for brag-doc preview / PDF export | `src/components/brag-docs/markdown.tsx`, `globals.css` (`.prose-workproof`) |
| Hosting / deploy | `vercel.json` defines one daily **Vercel Cron** (`/api/cron/capture-reminders`, `0 14 * * *`); no other CI in-repo. Node support is declared as **20.20+ or 22.22+**. Target is **Vercel + Neon**; runbook: [`operations/DEPLOY.md`](operations/DEPLOY.md). | `package.json`, `vercel.json`, `operations/DEPLOY.md` |
| Security headers | Baseline headers on every route (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`); **no CSP** yet | `next.config.ts` |
| Abuse protection / cache | **Upstash**: granular auth IP/email policies (**fail closed in production**), per-user AI burst + daily limits, billing/webhook limits, and a 60s non-sensitive admin cache. Cache Components does not cache session/owner data; its shared cache is limited to the public footer. **Turnstile** server-verifies signup + reset-email requests. | `next.config.ts`, `src/proxy.ts`, `src/lib/rate-limit.ts`, `src/components/marketing/site-footer.tsx`, [`architecture/instant-navigation-review.md`](architecture/instant-navigation-review.md) |
| Billing | **Lemon Squeezy** `@lemonsqueezy/lemonsqueezy.js` 4 — optional Free/Pro (monthly + annual), env-flagged; signature-verified webhook (idempotent + ordering guard), plan gating; tables in migrations `0003`–`0004` | `src/lib/billing/*`, `src/app/api/billing/webhook`, [`BILLING.md`](features/BILLING.md) |
| Observability | **Sentry** (errors + tracing), **PostHog** (product analytics, server-side domain events via `posthog-node`, `/ingest` reverse proxy), **Vercel** Analytics + Speed Insights. All env-flagged/dormant; conservative privacy (no replay, id+email, `sendDefaultPii:false`). | `src/instrumentation*.ts`, `src/lib/observability/*`, `next.config.ts`, [`OBSERVABILITY.md`](features/OBSERVABILITY.md) |

## Known documentation drift / conflicts

As of last-verified date:

- **`docs/features/DESIGN_SYSTEM.md`** was referenced by `AGENTS.md` and
  `CLAUDE.md` before it existed (old path `docs/DESIGN_SYSTEM.md`). Now created
  and references fixed. If you still see `docs/DESIGN_SYSTEM.md` anywhere active,
  it's stale.
- **Env vars:** `NEXT_PUBLIC_APP_URL` (client auth base URL) exists in code and
  is listed in the README env table. See Environment-variable truth below.
- **`.env.example`** was previously gitignored by `.env*`, so the file the README
  tells you to copy wasn't actually committed. Fixed by adding `!.env.example`
  to `.gitignore` (the template holds placeholders only, no secrets).
- No broad application test suite exists; `pnpm test:ai` and
  `pnpm test:security` are focused regression suites. Verification still
  includes typecheck + lint + build where required, plus manual flows.

## Source-of-truth map

| Area | Current code truth | Current docs | Notes |
| --- | --- | --- | --- |
| Architecture / layering | `src/app/**`, `src/db/**`, `src/lib/**` | `docs/features/ARCHITECTURE.md` | Layer map + data-access rules live in the doc. |
| Design system / UI | `src/app/globals.css`, `components.json`, `src/components/ui/**` | `docs/features/DESIGN_SYSTEM.md` | Tokens are in `globals.css`; components are base-ui, not Radix. |
| Routes | `src/app/(marketing|auth|app)/**`, `src/app/api/auth/[...all]` | `docs/features/ARCHITECTURE.md` (Routing) | `(app)` layout calls `requireUser()`. Public `(marketing)` routes: `/`, `/example`, `/pricing`, `/terms`, `/privacy`, `/refund-policy`. |
| Data model | `src/db/schema/*.ts` | `docs/features/ARCHITECTURE.md` (Data access rules) | Owner-scoped by `userId`; auth table consts must stay `user`/`session`/`account`/`verification`. `profiles.captureReminderCadence` + owner-scoping indexes are captured in migration `0002`; the owner-scoped `rubrics` table (saved custom promotion rubrics) is migration `0005`; the owner-scoped `goals` + `learning_entries` tables (work-memory expansion) are migration `0007` (`pnpm db:push` or `db:migrate` to apply). |
| Auth | `src/lib/auth.ts`, `auth-client.ts`, `session.ts`, `email.ts` | `README.md`, ARCHITECTURE.md, [`features/EMAIL.md`](features/EMAIL.md) | Email/password + reset (`/forgot-password`, `/reset-password`) + verification (banner in `(app)/layout.tsx`) + change-password (`/settings`) + env-gated Google. |
| AI generation | `src/lib/ai/{index,provider,prompt-safety,bragdoc,templates,extract,backfill,capture,strengthen,readiness,goal-evidence,goal-summary,learning-synthesis,types}.ts` | [`features/AI.md`](features/AI.md), ARCHITECTURE.md | Direct OpenAI Responses API via Vercel AI SDK; Google rollback; model selection isolated in `provider.ts`; grounded only in user's own data; every flow has a deterministic fallback. |
| Domain vocabulary | `src/lib/constants.ts` | (code is source of truth) | Categories, formats, tones, statuses. Keep DB defaults in sync. |
| Billing | `src/lib/billing/*`, `src/app/api/billing/webhook`, `src/app/(app)/billing` | [`features/BILLING.md`](features/BILLING.md) | Optional (env-flagged). Webhook is source of truth; entitlements via `getEntitlements()`; owner-scoped actions. Tables in migrations `0003`–`0004`. Pro work-memory entitlements (`canUseAdvancedGoalAnalysis`, `canUseLearningSynthesis`, `canUseAdvancedEvidenceLinks`) gate the goal/learning AI coach; manual goal/learning CRUD stays free. |
| Admin | `src/lib/admin/*`, `src/app/(admin)/admin/**` | [`features/ADMIN.md`](features/ADMIN.md) | Gated by `requireAdmin()` (env `ADMIN_EMAIL`, no DB role; non-admins 404). Queries are **cross-account, not owner-scoped** — admin-only by design. Safe actions only (no deletes). |
| Abuse protection / cache | `src/proxy.ts`, `src/lib/rate-limit.ts`, `src/lib/security/turnstile.ts`, `src/lib/cache.ts` | [`operations/SECURITY_ABUSE_PROTECTION.md`](operations/SECURITY_ABUSE_PROTECTION.md) | Production public auth requires Upstash and fails closed; authenticated AI/billing and signed webhook limits fail open. Turnstile covers signup + reset requests only. Redis identifiers are HMACed. |
| Env / config | `.env.example`, `process.env.*` usages | `README.md`, this file | See Environment-variable truth. |
| Demo data | `src/db/seed.ts` | `README.md` (`pnpm db:seed`) | Login `demo@cookd.work` / `cookd-demo`. |
| Transactional email | `src/lib/email.ts`, `scripts/preview-emails.ts`, `tests/email/` | [`features/EMAIL.md`](features/EMAIL.md) | Send layer + shared email-safe template system (escaped dynamic values, text fallbacks). `pnpm email:preview` renders all templates locally; `pnpm test:email` guards escaping/links. |
| Reminders / cron | `src/lib/reminders.ts`, `src/lib/queries/reminders.ts`, `src/app/api/cron/capture-reminders/route.ts`, `vercel.json` | [`operations/SECURITY_ABUSE_PROTECTION.md`](operations/SECURITY_ABUSE_PROTECTION.md) | Daily Vercel Cron emails capture reminders (cadence `off`/`weekly`/`biweekly`), atomically claims recipients and caps runs at 200. **Built but dormant/unreleased** — 401s without `CRON_SECRET`; needs `RESEND_API_KEY` to send. |

## Doc status guide

- **Current feature/system docs** → `docs/features/` (`ARCHITECTURE.md`,
  `DESIGN_SYSTEM.md`). The canonical "how it works now" docs.
- **Operational docs** → `docs/operations/` (runbooks, setup, testing,
  observability, deploy, security ops). Has [`DEPLOY.md`](operations/DEPLOY.md).
- **Strategy docs** → `docs/strategy/` (roadmap, product/growth planning that
  still guides decisions): `ROADMAP.md`, `LAUNCH_MARKETING_PLAN_2026.md` (the
  current marketing plan).
- **Archived / historical** → `docs/archive/{implementation,reviews,strategy,ui}/`
  (completed plans, old audits/reviews, superseded strategy, shipped revamp
  specs). Holds the superseded 2026-06-21 marketing plan and the shipped Fable
  landing-direction docs. Never delete docs — move stale/completed ones here.

See [`docs/README.md`](README.md) for the full index and folder rules.

## Work rules for future agents

- **Trust code over docs.** On conflict, follow the code, fix the doc, and call
  out the mismatch in your summary.
- **Surgical changes only.** Every changed line should trace to the request.
  Don't refactor or restyle adjacent code/docs.
- **Match existing patterns.** New queries/actions are **owner-scoped** by
  `userId`; mutations match on `(id, userId)`. New validators are Zod; new UI
  uses existing shadcn primitives in `src/components/ui` and design tokens (no
  ad-hoc colors, no gradient backgrounds unless asked).
- **AI flows stay grounded** in the user's own wins — never invent metrics; keep
  model selection isolated in `src/lib/ai/provider.ts`.
- **Windows shell = `cmd.exe`** syntax (see `AGENTS.md`). Use `&&`, `set FOO=bar`.
- **One commit per task**, not batched.
- **Update docs** when you change architecture, routes/APIs, env vars, DB schema,
  auth/security behavior, or user-visible feature behavior — and update the
  "Last verified" date here if you re-verify the stack.

## Verification commands

Focused Node test suites plus the build gates:

```bash
pnpm typecheck     # tsc --noEmit
pnpm lint          # eslint
pnpm build         # next build (catches RSC/route errors)
pnpm test:ai       # AI fallback/routing invariants
pnpm test:email    # email template escaping/link/fallback invariants
pnpm test:security # abuse, Turnstile, quota, entitlement invariants
pnpm email:preview # render all email templates to .email-previews/ (no sends)
pnpm dev           # manual check at http://localhost:3000
```

Database (needs `DATABASE_URL`):

```bash
pnpm db:push       # sync schema to DB
pnpm db:seed       # load demo data (demo@cookd.work / cookd-demo)
pnpm db:studio     # inspect data
```

## Environment-variable truth

Verified against `.env.example` and `process.env.*` usages in code.

| Variable | Required | Used by | Notes |
| --- | --- | --- | --- |
| `DATABASE_URL` | yes | `src/db/index.ts`, `drizzle.config.ts`, `seed.ts` | Postgres / Neon connection string. |
| `BETTER_AUTH_SECRET` | yes | BetterAuth (read internally) | Long random secret for session signing. |
| `BETTER_AUTH_URL` | yes | `src/lib/auth.ts` (`baseURL`) | App base URL, e.g. `http://localhost:3000`. |
| `NEXT_PUBLIC_APP_URL` | recommended | `src/lib/auth-client.ts` (`baseURL`) | Client auth base URL; in `.env.example`. |
| `BETTER_AUTH_API_KEY` | no | `src/lib/auth.ts` (`dash()` plugin, read internally) | Connects the `@better-auth/infra` dashboard plugin. Unset → no-op. Optional overrides: `BETTER_AUTH_API_URL`, `BETTER_AUTH_KV_URL`. |
| `NEXT_PUBLIC_SITE_URL` | no | `src/lib/seo.ts` (`SITE_URL`) | Canonical site URL for SEO metadata/sitemap/robots/OG. Unset → `https://www.cookd.work`. |
| `RESEND_API_KEY` | production auth email: yes | `src/lib/email.ts` | Sends auth/reminder mail. Production refuses sends when unset and never logs recipient/token links; local fallback logs only that no message was sent. |
| `EMAIL_FROM` | no | `src/lib/email.ts` | Verified sender for auth mail (default: Resend sandbox). |
| `CRON_SECRET` | no | `src/app/api/cron/capture-reminders/route.ts` | Bearer secret authorizing the daily capture-reminder cron. Unset → the endpoint 401s and no reminders send (the email cron is built but dormant/unreleased). Sending also needs `RESEND_API_KEY`. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | `src/lib/auth.ts` | Registers the Google provider when both are set. |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | no | `src/components/auth/auth-form.tsx` | `"true"` shows the "Continue with Google" button. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | production signup/reset: yes | `src/components/auth/turnstile-check.tsx` | Public site key. Separate preview/production widgets recommended. Outside production, missing key uses Cloudflare's official test key. |
| `TURNSTILE_SECRET_KEY` | production signup/reset: yes | `src/lib/security/turnstile.ts` | Server-only Siteverify secret. Missing production key fails protected auth closed. |
| `ADMIN_EMAIL` | no | `src/lib/admin/config.ts` | Single email that unlocks the `/admin` dashboard. Unset → `/admin` 404s for everyone. |
| `OPENAI_API_KEY` | no | `src/lib/ai/provider.ts` | Enables direct OpenAI Responses calls; preferred when both provider keys exist. |
| `AI_PROVIDER` | no | `src/lib/ai/provider.ts` | Optional `openai` / `google` selector; invalid values disable provider calls. |
| `OPENAI_MODEL_LUNA` / `OPENAI_MODEL_TERRA` | no | `src/lib/ai/provider.ts` | Override the two OpenAI model tiers. |
| `GOOGLE_GENERATIVE_AI_API_KEY` | no | `src/lib/ai/provider.ts` | Optional Google rollback provider key. |
| `GEMINI_MODEL` / `GEMINI_MODEL_HIGH` | no | `src/lib/ai/provider.ts` | Optional Google rollback model overrides. |
| `LEMONSQUEEZY_API_KEY` / `LEMONSQUEEZY_STORE_ID` / `LEMONSQUEEZY_WEBHOOK_SECRET` | no | `src/lib/billing/*` | All required together to turn billing on; unset → no plan limits, billing UI hidden. |
| `LEMONSQUEEZY_VARIANT_PRO_MONTHLY` / `LEMONSQUEEZY_VARIANT_PRO_ANNUAL` | no | `src/lib/billing/plans.ts` | Pro variant ids (upgrade/downgrade paths). |
| `NEXT_PUBLIC_SENTRY_DSN` | no | `src/instrumentation*.ts`, `src/lib/observability/config.ts` | Enables Sentry (client + server + edge). Unset → no error/perf monitoring. |
| `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` | no | `next.config.ts` (`withSentryConfig`) | Source-map upload at build; only runs when the auth token is set (CI). |
| `NEXT_PUBLIC_POSTHOG_KEY` | no | `src/lib/observability/*` | Enables PostHog client + server analytics. Unset → no events. |
| `NEXT_PUBLIC_POSTHOG_HOST` | no | `src/lib/observability/config.ts` | Ingest host for server-side capture; default `https://us.i.posthog.com` (EU: `https://eu.i.posthog.com`). |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | production public auth: yes | `src/lib/upstash/redis.ts` | Enable rate limiting + admin cache. Missing/unavailable production Redis fails sensitive auth closed; authenticated AI/billing and signed webhook limits intentionally fail open. |

## Before ending a task — checklist

- [ ] Changes are surgical and trace to the request.
- [ ] `pnpm typecheck` and `pnpm lint` pass (and `pnpm build` for route/RSC
      changes).
- [ ] Owner-scoping preserved on any new query/action.
- [ ] Docs updated if architecture / routes / env / schema / auth / feature
      behavior changed; stale docs moved to `docs/archive/`, not deleted.
- [ ] If you re-verified the stack, bump "Last verified" at the top of this file.
- [ ] Summary names any doc/code drift you found.
