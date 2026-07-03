# Playbook — Architecture Doc Update

Status: **current** · For: keeping the architecture docs true after feature or
service changes.

## 1. What "architecture docs" means here

Two tiers, different jobs:

1. **Markdown feature docs** (`docs/features/*.md`) + the truth tables in
   [`../../AGENT_START_HERE.md`](../../AGENT_START_HERE.md) — the canonical
   "how it works now". **These must never drift.**
2. **HTML reference** (`docs/architecture/*.html`, 17 pages) — a rich, dated
   snapshot for browsing. Nice to keep true, but it's explicitly *reference,
   not truth*; on conflict the Markdown docs + code win.

## 2. When to run this playbook

After changing: routes/route groups, DB schema (new migration), env vars, auth
config, AI flows/models, billing plans/gates, integrations
(add/remove/replace), rate limiting/caching, observability wiring, or the
deploy story.

## 3. Update order

1. **The feature doc** for the changed system (`ARCHITECTURE.md`, `AI.md`,
   `BILLING.md`, `DESIGN_SYSTEM.md`, `OBSERVABILITY.md`, `ADMIN.md`) — update
   the specific facts, keep the doc's existing structure and voice.
2. **`AGENT_START_HERE.md`** — the stack table, source-of-truth map, env-var
   table, and route list as applicable; bump its "Last verified" date only if
   you actually re-verified the whole stack table.
3. **`README.md` (root)** — env table + feature blurbs if user-visible or
   env-visible.
4. **`.env.example`** — add/remove vars with the same comment style.
5. **Downstream copies:** `public/llms*.txt` + `ai-discovery.json` (if
   features/pricing/URLs changed), `docs/operations/DEPLOY.md` (if env/runtime
   changed), [`../REPO_KNOWLEDGE_MAP.md`](../REPO_KNOWLEDGE_MAP.md) (if the
   route map / services table changed).
6. **HTML reference** — fix the affected page(s) surgically (they're plain
   static HTML; match the existing markup). If the drift is too broad to fix
   honestly, add a dated "stale — see the Markdown docs" note to the affected
   page instead of leaving it silently wrong.
7. **`ROADMAP.md`** — move shipped work into the shipped section when a
   feature lands.

## 4. Rules

- Derive every statement from code you actually read — no aspirational docs.
- Keep each doc's status line accurate (`current` / `superseded` / …); a
  replaced doc moves to `docs/archive/` with a pointer, never deleted.
- One source of truth per fact: prices live in `plans.ts`, models in
  `provider.ts`, env in `.env.example` — docs point at them rather than
  duplicating values where possible.

## 5. Verify & hand off

`pnpm typecheck && pnpm lint` (and `pnpm build` if code changed too). Report:
which docs were touched, which facts changed, any drift you found that predated
your change (fix or flag it), and whether the HTML reference is fully true or
carries a stale-note.
