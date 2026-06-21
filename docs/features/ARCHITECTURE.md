# Cookd — Architecture

Status: **current** · MVP

A concise map of how the app is put together and where future work plugs in.

## Stack

- **Next.js 16** App Router (Server Components + Server Actions), TypeScript
- **Tailwind v4** + **shadcn/ui** (base-nova; components use base-ui `render`
  props, not Radix `asChild`)
- **Drizzle ORM** + **PostgreSQL** (Neon-compatible, `postgres` driver)
- **BetterAuth** (email/password with reset + verification; env-gated Google)

## Routing

Route groups under `src/app`:

- `(marketing)` — public landing (`/`) and `/example`. Static.
- `(auth)` — `/login`, `/signup`, `/forgot-password`, `/reset-password`.
  Login/signup redirect to `/dashboard` when signed in.
- `(app)` — authenticated product. The group `layout.tsx` calls `requireUser()`
  and renders the sidebar shell. Includes `error.tsx` + `loading.tsx`. Routes:
  `dashboard`, `wins` (+ `wins/new`, `wins/quick`, `wins/[id]`), `insights`,
  `projects`, `review-cycles`, `prep` (promotion readiness), `rubrics`
  (+ `rubrics/new`, `rubrics/[id]/edit` — saved custom promotion rubrics),
  `reflect` (weekly reflection), `brag-docs`, `billing`, `settings`.
- `api/auth/[...all]` — BetterAuth handler.

## Layers

```
src/
  db/            Drizzle schema (one file per entity) + client + seed
  lib/
    auth.ts      BetterAuth instance (Drizzle adapter; reset/verify/social)
    auth-client.ts  BetterAuth React client (signIn/Up, reset, verify, change)
    email.ts     Transactional email (Resend when keyed; console fallback)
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

### AI layer

`lib/ai/index.ts` exposes four flows — `generateBragDoc`, `draftWinFromText`
(Quick Capture), `coachWin` (strengthen a win), and `analyzeReadiness`
(promotion readiness). Each uses Gemini when `GOOGLE_GENERATIVE_AI_API_KEY` is
set and falls back to a deterministic path otherwise, returning a `source` tag.
All paths are grounded **only** in the user's own data — no invented metrics.
Model selection (via the Vercel AI SDK) lives in `lib/ai/provider.ts`; each flow
has its own provider + fallback file. `analyzeReadiness` accepts an optional custom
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
- **Reminder delivery** (email/push): the cadence preference
  (`profiles.captureReminderCadence`) and in-app nudge exist; actual scheduled
  delivery is the future add. Transactional email infra (`lib/email.ts`) now
  exists for auth mail and can be reused here.
- **Teams / sharing / billing / notifications**: out of scope by design. The
  isolated AI layer and owner-scoped data model keep these additive.
