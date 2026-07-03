# Prompt — Feature / Dashboard Polish

Use to raise one app area (dashboard, wins, capture, goals, learning,
insights, prep, reflect, brag-docs, billing, settings) to the quality bar.
Best model: Sonnet-tier; Fable/Opus for judgment-heavy visual work.
Copy everything below the line, filling in the area.

---

You are working in the Cookd repository. Your task: polish the **«AREA, e.g.
/goals»** area of the authenticated app to the project quality bar — UX,
states, copy, and visual signature — without changing its behavior or data
model.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/PROJECT_QUALITY_BAR.md` (the standard),
`docs/features/DESIGN_SYSTEM.md`, `docs/features/ARCHITECTURE.md`, and the
area's code (`src/app/(app)/«area»/**`, `src/components/«area»/**`,
`src/lib/{queries,actions}/«area».ts`). Claude Code: apply the
`eastbase-premium-ui` skill (required for any UI change, including states).

**Steps:**
1. Walk the area as a new user (fresh seed), a returning user (demo data), and
   an error case. Note every rough edge: default-looking states, dead-end
   copy, layout breaks, missing feedback, off-signature styling.
2. Fix in priority order: broken > misleading > empty/loading/error states >
   copy voice > visual refinement. Empty states must orient and invite the
   next action (see `ArchiveState` / existing patterns); loading uses
   `Skeleton`/`PageHeaderSkeleton` shapes that match the real layout; errors
   are honest and recoverable.
3. Keep composition token-driven: existing primitives from
   `src/components/ui/**`, ledger utilities, bespoke SVG (extend
   `insights/charts.tsx` patterns) — no chart libraries, no gradients, no
   ad-hoc colors.
4. Copy in the Cookd voice; numbers typeset deliberately (Fraunces/ledger
   patterns); AI results always show their `source` honestly.
5. If you touched behavior-adjacent code, confirm owner-scoping and
   entitlement gates are unchanged.

**Scope boundaries:** one area per run. No schema changes, no new routes, no
new dependencies, no action-logic rewrites (flag issues you find instead).
Don't restyle other areas "while you're there".

**Safety:** local only; no pushes; billing surfaces in test mode.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`; manual pass at 375px
+ desktop, light + dark, reduced motion; keyboard-navigate the forms.

**Git:** one commit: `feat(«area»): polish to project quality bar` (or `fix:`
if purely corrective).

**Report:** before/after per fix (screenshots when possible), issues found but
out of scope (with file refs), and verification results.
