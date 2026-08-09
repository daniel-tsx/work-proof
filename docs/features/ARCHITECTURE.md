# Cookd — Architecture

Status: **current** · Last verified: **2026-08-09** · MVP

A concise map of how the app is put together and where future work plugs in.

## Stack

- **Next.js 16.3** App Router (Server Components + Server Actions), Cache
  Components + Partial Prefetching, TypeScript
- **Tailwind v4** + **shadcn/ui** (base-nova; components use base-ui `render`
  props, not Radix `asChild`)
- **Drizzle ORM** + **PostgreSQL** (Neon-compatible, `postgres` driver)
- **BetterAuth** (email/password with reset + verification; env-gated Google)

## Routing

Route groups under `src/app`:

- `(marketing)` — public landing (`/`) and `/example`. Static.
- `(auth)` — `/login`, `/signup`, `/forgot-password`, `/reset-password`.
  Login/signup redirect to `/dashboard` when signed in.
- `(app)` — authenticated product. The group `layout.tsx` resolves
  `requireUser()` inside an explicit Suspense boundary before rendering the
  private sidebar shell. Includes `error.tsx` + `loading.tsx`. Routes:
  `dashboard`, `capture` (Universal Capture inbox), `wins` (+ `wins/new`,
  `wins/quick`, `wins/backfill`, `wins/[id]`), `goals`
  (+ `goals/new`, `goals/[id]`, `goals/[id]/edit`), `learning`
  (+ `learning/new`, `learning/[id]`, `learning/[id]/edit`), `insights`,
  `projects`, `review-cycles`, `prep` (promotion readiness), `rubrics`
  (+ `rubrics/new`, `rubrics/[id]/edit` — saved custom promotion rubrics),
  `reflect` (weekly reflection), `brag-docs`, `billing`, `settings`.
- `api/auth/[...all]` — BetterAuth handler.
- `api/billing/webhook` — Lemon Squeezy webhook (HMAC-verified, request-time
  `POST` on the project-default Node runtime).
- `api/cron/capture-reminders` — daily **Vercel Cron** (`vercel.json`, `0 14 * * *`)
  that emails capture reminders; `CRON_SECRET`-gated (401 without it), so it stays
  dormant/unreleased until configured.

These three route handlers plus the Server Actions are the whole HTTP surface.

Cache Components does not cache owner-scoped/session/admin query results. The
public footer is the only shared `"use cache"` region; route-level loading files
provide prefetched shells while private data streams at request time. See
[`../architecture/instant-navigation-review.md`](../architecture/instant-navigation-review.md).

## Layers

```
src/
  db/            Drizzle schema (one file per entity) + client + seed
  lib/
    auth.ts      BetterAuth instance (Drizzle adapter; reset/verify/social + Turnstile)
    auth-client.ts  BetterAuth React client (signIn/Up, reset, verify, change)
    email.ts     Transactional email (Resend; safe subject-only local fallback)
    rate-limit.ts Named Upstash policies for public auth and costly mutations
    session.ts   getSession() / requireUser() helpers
    constants.ts Domain vocabulary (categories, formats, tones, statuses)
    validators/  Zod schemas (one per entity)
    queries/     Read helpers (owner-scoped)
    actions/     Server Actions (mutations; auth-guarded, revalidate)
    ai/          AI flows (provider-agnostic): index + provider + per-flow files
  components/
    ui/          shadcn primitives
    app/         shell, shared form/select/delete helpers
    <feature>/   feature components (projects, wins, insights, prep, reflect, …)
```

### Data access rules

- Every query and action is **owner-scoped** by `userId`; mutations match on
  `(id, userId)` so a user can only touch their own rows.
- Calendar fields are `date` (string `YYYY-MM-DD`); audit fields are
  `timestamp`. Array fields (skills, tags, evidence links) are `jsonb`.
- DB columns are snake_case via Drizzle's `casing: "snake_case"`; the BetterAuth
  adapter resolves models/fields by the camelCase JS keys, so auth table consts
  must stay named `user`/`session`/`account`/`verification`.

### Owner-scoped entities

Alongside **wins**, **projects**, and **review cycles**, the work-memory layer
adds two private, owner-scoped entities (schema in `db/schema/goals.ts` +
`db/schema/learning.ts`, migration `0007`):

- **goals** — personal goals / OKRs (status, confidence, target date, success
  metric, optional review cycle, jsonb `linkedWinIds` + `skills`). CRUD at
  `/goals`.
- **learning_entries** — a career-growth learning log (entry date, skill,
  source type, summary / lesson / next step, jsonb `linkedWinIds`, optional
  `goalId`). CRUD at `/learning`.

Both follow the same owner-scoping rules below and feed the same career-evidence
goal as wins. The **Universal Capture** inbox (`/capture`) is the shared front
door: one AI run sorts a messy recap into reviewed win / goal / learning drafts.

### AI layer

`lib/ai/index.ts` exposes flows for brag-doc generation (`generateBragDoc`),
text → win draft(s) (`draftWinFromText` for Quick Capture, `draftWinsFromText`
for Backfill), text → typed drafts (`draftCaptureItems` for Universal Capture,
which classifies into win / goal / learning), win coaching (`coachWin`),
promotion readiness (`analyzeReadiness`), and the **Pro** work-memory coach
(`analyzeGoalEvidence`, `generateGoalSummary`, `synthesizeLearning`; goal →
competency mapping reuses `analyzeReadiness`). Each uses the direct OpenAI
Responses API when `OPENAI_API_KEY` is set (or Google only when selected as the
rollback provider) and falls back to a deterministic path otherwise, returning
a `source` tag.
All paths are grounded **only** in the user's own data — no invented metrics.
Model selection, timeouts, output caps, retry count, and provider-safe telemetry
live in `lib/ai/provider.ts`; each flow has its own provider + fallback file.
OpenAI calls use `store:false`, and user-authored work is serialized as untrusted
JSON source data. `analyzeReadiness` accepts an optional custom
competency framework (from a saved rubric in the `rubrics` table) plus the
rubric's pasted text, which only *interprets* the competencies and is never
treated as evidence. See [`AI.md`](AI.md) for the full map and rules.

## Future integrations (not in MVP)

The MVP intentionally ships no third-party integrations. They slot in without a
rewrite:

- **Auth providers**: Google is wired in `lib/auth.ts` `socialProviders`,
  registered only when `GOOGLE_CLIENT_ID`/`SECRET` are set (button gated by
  `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`). Add GitHub etc. the same way.
- **Capture sources** (Slack/Jira/GitHub/Calendar/Notion): would write `wins`
  rows through the same `lib/actions/wins.ts` surface (the Quick Capture
  `draftWinFromText` flow is the manual analogue); add an `imports` table +
  per-source adapters under `lib/integrations/`.
- **Reminder delivery** (email): **built but dormant/unreleased.** A daily
  **Vercel Cron** (`vercel.json` → `/api/cron/capture-reminders` →
  `lib/reminders.ts`) emails the cadence preference
  (`profiles.captureReminderCadence`, set in `/settings`). A conditional
  database claim on `profiles.lastReminderSentAt` prevents overlapping cron
  invocations from sending the same reminder; failed sends release that claim.
  Delivery is capped per run and sent via `lib/email.ts`. It's inert unless
  `CRON_SECRET` + `RESEND_API_KEY` are set, so the pre-launch product still ships
  with the in-app nudge only; push/SMS delivery remains a future add.
- **Teams / sharing / notifications**: out of scope by design. The
  isolated AI layer and owner-scoped data model keep these additive.
