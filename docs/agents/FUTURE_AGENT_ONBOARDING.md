# Future Agent Onboarding

Status: **current** · Last updated: **2026-07-03**

Read this first. Five minutes here saves an hour of rediscovery.

## What this is

**Cookd** (`www.cookd.work`, repo name `work-proof`) — a private work-memory
tool by Eastbase Studio. Capture wins/goals/learning fast; AI grounded only in
your own data turns them into review drafts, promotion packets, resume
bullets. MVP, deployed, pre-public-launch, zero traction claims allowed.
Stack: Next.js 16 App Router + TS, Tailwind v4 + shadcn (base-nova),
Drizzle + Neon Postgres, BetterAuth, Gemini (Vercel AI SDK), Lemon Squeezy —
everything beyond DB+auth is env-flagged and degrades gracefully.

## Read, in order

1. [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md) — current truth (stack,
   env, source-of-truth map). Every session.
2. [`../../AGENTS.md`](../../AGENTS.md) — operating rules + the task→docs
   matrix. Every session.
3. The docs your task maps to (per that matrix) + the matching playbook in
   [`playbooks/`](playbooks/).
4. [`PROJECT_QUALITY_BAR.md`](PROJECT_QUALITY_BAR.md) — before you call
   anything done.

## The standard, in one line

Specific to Cookd, honest about the MVP, owner-scoped, on-signature
("Editorial Archive" — warm paper, evergreen, sparse brass, no gradients),
verified with `pnpm typecheck && pnpm lint` (+ `build` for route changes) —
there is **no test suite**, so never claim tests pass.

## Common mistakes to avoid

- Writing generic SaaS copy or stock shadcn UI — read the design system;
  Claude Code must apply `eastbase-premium-ui` for any UI.
- Forgetting owner-scoping on a new query/action — the worst bug possible
  here.
- Hand-typing prices/limits — they come from `src/lib/billing/plans.ts`.
- Changing a fact in one place — facts have mirrors (page ↔ JSON-LD ↔ OG ↔
  `public/llms*.txt`).
- Trusting docs over code — code wins; fix the doc and say so.
- Inventing traction or overclaiming AI — grounded drafts, never guarantees.
- Pushing, touching production, or running `db:seed` outside local.

## Picking your prompt/playbook

Browse [`../agent-prompts/README.md`](../agent-prompts/README.md) (catalog
with model tiers + risk) — if a prompt exists for your task, start from it;
it encodes the reading list, boundaries, and report format. Playbooks hold
the method; skill specs ([`../skills/README.md`](../skills/README.md)) are
for converting these into real Claude Code skills.

## Handing off

End major work with the format in
[`../agent-prompts/handoff-after-major-task.md`](../agent-prompts/handoff-after-major-task.md):
outcome, commits, docs updated, **verified vs assumed**, follow-ups, and the
next task's matching prompt. Update stale docs in the same session.

## Human-only (never attempt — flag instead)

Domain/DNS · production env vars · live Lemon Squeezy config · real
payments/refunds · Resend sender verification · Google OAuth console · legal
sign-off · publishing/announcing anywhere.
