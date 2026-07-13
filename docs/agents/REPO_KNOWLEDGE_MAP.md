# Repo Knowledge Map

Status: **current** · Last verified: **2026-07-13**

The one-page map of this repository for agents. Deep truth lives in
[`../AGENT_START_HERE.md`](../AGENT_START_HERE.md) (stack/env/source-of-truth
tables); this doc is the orientation layer above it.

## Product summary

**Cookd** (`https://www.cookd.work`) — a private **work-memory** tool by
**Eastbase Studio**. Users capture work wins, goals, and learning (the messy
version, in seconds — including one "Universal Capture" paste that AI sorts into
typed drafts), and Cookd keeps them structured as **career evidence**: brag
docs, performance-review drafts, promotion packets, resume bullets, manager
updates.

- **Who it's for:** knowledge workers with formal reviews/promotions;
  beachhead: software engineers and tech ICs.
- **Pain:** work impact is scattered and forgotten, so reviews/promotions/raises
  are decided on what you can *recall*, not what you did.
- **Value:** a private record of real wins, turned into review-ready artifacts
  by AI that is **grounded only in the user's own data — never invented**.
- **Positioning voice:** "A Year, Kept" — the landing walks a working year;
  editorial-archive tone, not hype. Not a daily planner; built for people who
  come back after a week or three.
- **Stage:** MVP, deployed at `www.cookd.work`, **pre-public-launch**. No public
  traction — never claim any.
- **Business model:** optional Free/Pro (Lemon Squeezy, $9.99/mo · $99/yr). Free =
  manual everything + 10 AI generations/month; Pro = unlimited AI, premium
  exports, custom rubrics, AI work-memory coach.

## Route map

| Group | Routes | Notes |
| --- | --- | --- |
| `(marketing)` public | `/`, `/example`, `/pricing`, `/terms`, `/privacy`, `/refund-policy` | Static, indexable; JSON-LD on `/` and `/pricing`. |
| `(auth)` | `/login`, `/signup`, `/forgot-password`, `/reset-password` | noindex; redirect to `/dashboard` when signed in. |
| `(app)` private | `/dashboard`, `/capture`, `/wins` (+ `new`, `quick`, `backfill`, `[id]`), `/goals`, `/learning`, `/insights`, `/projects`, `/review-cycles`, `/prep`, `/rubrics`, `/reflect`, `/brag-docs`, `/billing`, `/settings` | Layout calls `requireUser()`; all queries owner-scoped. |
| `(admin)` | `/admin`, `/admin/users[/id]`, `/admin/subscribers`, `/admin/billing-events`, `/admin/system` | `requireAdmin()` — env `ADMIN_EMAIL` only; 404 for everyone else. |
| API | `/api/auth/[...all]`, `/api/billing/webhook`, `/api/cron/capture-reminders` | The **only three** HTTP route handlers (the cron is `CRON_SECRET`-gated + dormant/unreleased). Everything else is Server Actions. |
| Agent-readable | `/llms.txt`, `/llms-full.txt`, `/ai-discovery.json` | Static files in `public/`; keep in sync with code facts. |

## Key files & folders

| Path | What lives there |
| --- | --- |
| `src/app/` | App Router route groups above + `sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`, `globals.css` (design tokens + signature utilities). |
| `src/db/schema/` | Drizzle schema, one file per entity (`wins`, `goals`, `learning`, `projects`, `review-cycles`, `rubrics`, `billing`, `profiles`, `generated-docs`, `auth`). Migrations in `drizzle/` (`0000`–`0007`). |
| `src/lib/queries/` · `src/lib/actions/` | Owner-scoped reads / Server Action mutations. **The owner-scoping invariant lives here.** |
| `src/lib/ai/` | All AI flows: `provider.ts` (model selection, the only Gemini touchpoint), per-flow impl + deterministic fallback files, `index.ts` selectors. |
| `src/lib/billing/` | `plans.ts` (prices, limits, entitlements — the pricing source of truth), `actions.ts`, `usage.ts`, `webhook.ts`. |
| `src/lib/admin/` | Cross-account admin queries/actions — deliberately **not** owner-scoped, isolated from `queries/`. |
| `src/lib/` misc | `auth.ts` / `auth-client.ts` / `session.ts` (BetterAuth), `email.ts` (Resend), `seo.ts` (site copy/URL), `constants.ts` (domain vocabulary), `rate-limit.ts` + `cache.ts` + `upstash/`, `observability/`. |
| `src/proxy.ts` | IP rate limiting for sensitive auth POSTs (Next.js proxy/middleware layer). |
| `src/components/` | `ui/` (shadcn base-nova primitives), `app/` (shell, skeletons, `ArchiveState`, `SealLoader`, `LedgerStat`), `motion/` (GSAP `Reveal`/`Counter`), `marketing/` (landing + `timeline.tsx`), `brand.tsx` (the seal), per-feature folders. |
| `src/components/insights/charts.tsx` | Bespoke token-driven SVG charts (`TrendArea`, `QualityGate`, `BarList`, `Sparkline`) — **no chart library, on purpose**. |
| `public/` | `llms.txt`, `llms-full.txt`, `ai-discovery.json`, brand assets. |
| `docs/` | See [`../README.md`](../README.md) for the index. |

## Services & integrations (all optional, env-flagged, degrade gracefully)

| Service | Role | Off-state behavior |
| --- | --- | --- |
| Neon Postgres | Database (pooled URL at runtime, direct URL for migrations) | required |
| BetterAuth | Email/password + reset + soft verification; env-gated Google OAuth | required (secret + URL) |
| OpenAI Responses (Vercel AI SDK, direct) | Primary AI; Luna routine + Terra strategic routes | deterministic fallbacks — app fully usable |
| Google Gemini | Temporary explicit AI rollback provider | deterministic fallbacks — app fully usable |
| Lemon Squeezy | Free/Pro billing, HMAC-verified webhook | no plan limits, billing UI hidden |
| Resend | Auth email | production sends fail closed; local fallback logs no recipients/tokens |
| Upstash Redis | Rate limiting + admin cache | production public auth fails closed; authenticated limits/cache fail open |
| Cloudflare Turnstile | Signup + reset-request bot verification | official test pair outside production; production requires both keys |
| Sentry / PostHog / Vercel Analytics | Errors / product analytics / vitals | dormant |
| Vercel | Hosting (Node runtime — not edge) + a daily capture-reminder Cron (`vercel.json`) | cron dormant until `CRON_SECRET` + `RESEND` set |

## Commands

```bash
pnpm install        # deps (pnpm is pinned via packageManager)
pnpm dev            # dev server at :3000
pnpm typecheck      # tsc --noEmit   ← run before ending any task
pnpm lint           # eslint         ← run before ending any task
pnpm build          # next build     ← run for route/RSC/metadata changes
pnpm db:generate|migrate|push|studio|seed   # Drizzle (needs DATABASE_URL)
```

**There is no test suite.** Verification = typecheck + lint + build + manual
run. Never claim tests pass. Demo login after `db:seed`:
`demo@cookd.work` / `cookd-demo`.

## Read-first docs

1. [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md) — every session.
2. [`../../AGENTS.md`](../../AGENTS.md) — operating guide + task→docs matrix.
3. The feature doc for your area (`docs/features/*`), per the matrix.
4. [`PROJECT_QUALITY_BAR.md`](PROJECT_QUALITY_BAR.md) — before calling work done.

## Known risks & sensitive areas

- **Owner-scoping is the security model.** Every non-admin query/mutation must
  filter by `userId` (mutations match `(id, userId)`). A missed scope = private
  career data leaking across accounts — the worst possible bug here.
- **Billing webhook** (`/api/billing/webhook`) — HMAC verification, idempotent
  upsert, and the `lemon_squeezy_updated_at` ordering guard are deliberate;
  don't "simplify" them.
- **AI grounding** — flows must never invent metrics/names/outcomes. Rubric
  text is interpretation-only, never evidence. Entitlement checks come
  **before** consuming an AI credit.
- **Auth tables** — Drizzle consts must stay named
  `user`/`session`/`account`/`verification` (BetterAuth adapter contract).
- **Migrations are manual in prod** (direct Neon URL); `db:seed` must never run
  against production.
- **Privacy posture** — no session replay, identify by id+email only,
  `sendDefaultPii: false`. Career data is sensitive; keep it conservative.

## Don't change casually

- `src/lib/billing/plans.ts` prices/limits (they drive checkout, `/pricing`,
  JSON-LD, and the llms files).
- `src/lib/ai/provider.ts` model selection — the only place models are chosen.
- Design tokens in `globals.css` / the "Editorial Archive" signature — no
  gradient backgrounds, no off-token colors, no stock chart libraries.
- `next.config.ts` rewrites (`/ingest` PostHog proxy, Sentry tunnel) and
  security headers.
- Public marketing claims — MVP, no traction; never add numbers that aren't
  real (see the do-not-claim list in `public/ai-discovery.json`).
- `.env.example` — keep in sync with the README env table when adding vars.
