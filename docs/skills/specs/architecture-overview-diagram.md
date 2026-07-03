# Skill Spec — cookd-architecture-update

**Purpose:** keep Cookd's architecture documentation (Markdown feature docs,
AGENT_START_HERE truth tables, and the HTML reference) true after feature or
service changes.

**When to use:** after changing routes, schema/migrations, env vars, auth, AI
flows/models, billing, integrations, rate limiting, observability, or deploy
story.
**When not to use:** incidental refactors already obvious from code; brand-new
doc types (propose first).

## Required inputs

- What changed (or "diff recent git log against doc last-verified dates").

## Required project docs

`docs/agents/playbooks/architecture-update.md` (the update order — follow it
exactly) · `docs/README.md` (doc rules and status vocabulary)

## Workflow

Playbook order: feature doc(s) → `AGENT_START_HERE.md` tables →
root `README.md` → `.env.example` → downstream copies (llms files, DEPLOY,
REPO_KNOWLEDGE_MAP) → HTML reference (surgical fix or dated stale-note) →
ROADMAP shipped section. Derive every statement from code actually read; one
source of truth per fact (prices in `plans.ts`, models in `provider.ts`).

## Expected outputs

Updated docs, accurate status lines, and a drift report.

**Files likely touched:** `docs/features/*.md`, `docs/AGENT_START_HERE.md`,
`README.md`, `.env.example`, `public/llms*.txt`, `docs/architecture/*.html`,
`docs/strategy/ROADMAP.md`, `docs/agents/REPO_KNOWLEDGE_MAP.md`.

## Checks

`pnpm typecheck && pnpm lint` (proves docs-only); internal links resolve.

## Safety boundaries

Docs + `.env.example` only — no product code; archive superseded docs (never
delete); no aspirational documentation; no pushes.

## Report format

Docs touched + facts changed → pre-existing drift found (fixed/flagged) →
HTML reference state (true / stale-noted) → last-verified dates bumped where
re-verified.

## Example invocation

> Run the cookd-architecture-update skill: we swapped Resend for another email
> provider and added two env vars. Bring every doc that mentions email back to
> truth.
