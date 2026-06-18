# WorkProof — Architecture

Status: **current** · MVP

A concise map of how the app is put together and where future work plugs in.

## Stack

- **Next.js 16** App Router (Server Components + Server Actions), TypeScript
- **Tailwind v4** + **shadcn/ui** (base-nova; components use base-ui `render`
  props, not Radix `asChild`)
- **Drizzle ORM** + **PostgreSQL** (Neon-compatible, `postgres` driver)
- **BetterAuth** (email/password)

## Routing

Route groups under `src/app`:

- `(marketing)` — public landing (`/`) and `/example`. Static.
- `(auth)` — `/login`, `/signup`. Redirect to `/dashboard` when signed in.
- `(app)` — authenticated product. The group `layout.tsx` calls `requireUser()`
  and renders the sidebar shell. Includes `error.tsx` + `loading.tsx`.
- `api/auth/[...all]` — BetterAuth handler.

## Layers

```
src/
  db/            Drizzle schema (one file per entity) + client + seed
  lib/
    auth.ts      BetterAuth instance (Drizzle adapter)
    session.ts   getSession() / requireUser() helpers
    constants.ts Domain vocabulary (categories, formats, tones, statuses)
    validators/  Zod schemas (one per entity)
    queries/     Read helpers (owner-scoped)
    actions/     Server Actions (mutations; auth-guarded, revalidate)
    ai/          Brag-doc generation (provider-agnostic)
  components/
    ui/          shadcn primitives
    app/         shell, shared form/select/delete helpers
    <feature>/   feature components (projects, wins, …)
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

`lib/ai/index.ts` exposes `generateBragDoc(input)`. It uses Claude when
`ANTHROPIC_API_KEY` is set and falls back to deterministic templates otherwise.
Both paths are grounded **only** in the user's selected wins — no invented
metrics. Provider code is isolated in `lib/ai/claude.ts`; templates in
`lib/ai/templates.ts`.

## Future integrations (not in MVP)

The MVP intentionally ships no third-party integrations. They slot in without a
rewrite:

- **Auth providers** (Google/GitHub): add `socialProviders` in `lib/auth.ts`
  (TODO marker present).
- **Capture sources** (Slack/Jira/GitHub/Calendar/Notion): would write `wins`
  rows through the same `lib/actions/wins.ts` surface; add an `imports` table +
  per-source adapters under `lib/integrations/`.
- **More AI flows** (`generateResumeBullets`, `rewriteWin`): add to
  `lib/ai/index.ts` reusing the provider-selection pattern (TODO marker
  present).
- **Teams / sharing / billing / notifications**: out of scope by design.
