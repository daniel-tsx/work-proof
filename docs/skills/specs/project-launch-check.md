# Skill Spec — cookd-launch-check

**Purpose:** Cookd-specific launch-readiness gate — verify the product is
safe, honest, and polished enough for a public moment, returning a verdict
with blockers vs follow-ups.

**When to use:** before launching, announcing, publishing, or meaningfully
updating Cookd (Product Hunt, HN, X, a pricing change going live).
**When not to use:** ordinary implementation, code review of a diff (use
`eastbase-review-pr`), or routine polish (use the dashboard-polish skill).

**Composes with:** the studio `eastbase-launch-check` skill (the generic gate)
— this skill adds Cookd's specifics below.

## Required inputs

- The launch moment ("PH launch", "pricing goes live") and any known deadline.
- Whether billing/AI/email/analytics are intended ON at launch (env plan).

## Required project docs

`AGENTS.md` · `docs/AGENT_START_HERE.md` ·
`docs/agents/playbooks/final-launch-polish.md` (sweep order) ·
`docs/agents/PROJECT_QUALITY_BAR.md` · `docs/operations/DEPLOY.md` ·
`docs/operations/SEO_LAUNCH_CHECKLIST.md`

## Workflow

1. Run the playbook's eight-step sweep (core flow → marketing → app states →
   auth → billing test-mode → legal/support → SEO/llms sync → observability).
2. Cookd-specific gates: AI flows degrade correctly with **no** Gemini key;
   Free cap (10/month) enforced when billing on; entitlement checks precede
   credit consumption; `/admin` 404s for non-admins; demo seed never in prod;
   Resend + Upstash + Turnstile flagged as launch-required (public production
   auth now fails closed when its email/bot/rate-limit dependencies are absent).
3. Classify every finding: P0/P1 blocker vs P2/P3 follow-up. Fix
   small-to-medium issues; don't half-fix large ones.
4. Produce the human-only production checklist (domain, env vars, webhook,
   Search Console, sender verification) in execution order.

## Expected outputs

Launch verdict (Ready / Ready with caveats / Not ready) + fixed-items list +
blockers/follow-ups table + human-only checklist.

**Files likely touched:** app/marketing components (fixes), copy files,
`public/llms*.txt`, `docs/strategy/ROADMAP.md`.

## Checks

`pnpm typecheck && pnpm lint && pnpm build` + manual `pnpm dev` pass of the
core flow. No test suite exists — state it.

## Safety boundaries

Billing test mode only; production config read-only; no pushes; no `.env`
values printed; no destructive tests.

## Report format

Verdict → blockers (file refs) → follow-ups → fixes made (commits) →
human-only list → verified vs assumed.

## Example invocation

> Run the cookd-launch-check skill: we want to announce on Product Hunt next
> Tuesday with billing ON and Gemini ON. Full sweep, fix what you safely can,
> and give me the verdict + my manual checklist.
