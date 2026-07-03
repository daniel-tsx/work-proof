# Skill Spec — cookd-dashboard-polish

**Purpose:** raise one authenticated app area (dashboard, wins, capture,
goals, learning, insights, projects, review-cycles, prep, rubrics, reflect,
brag-docs, billing, settings) to the project quality bar — states, copy,
signature — without behavior changes.

**When to use:** an area looks default/rough; empty/loading/error states are
undesigned; copy is off-voice; pre-launch app sweep found follow-ups.
**When not to use:** new features or schema changes (feature work), marketing
pages (landing skill), pure logic bugs (ordinary fix).

**Composes with:** `eastbase-premium-ui` (required method for every UI
change, including states).

## Required inputs

- The area (one per run) and any specific complaints.

## Required project docs

`docs/agents/PROJECT_QUALITY_BAR.md` (the standard) ·
`docs/features/DESIGN_SYSTEM.md` (signature: ledger bands, bespoke SVG,
`ArchiveState`/`Skeleton`/`SealLoader`, brass discipline) ·
`docs/features/ARCHITECTURE.md` · the area's code
(`src/app/(app)/«area»/**`, `src/components/«area»/**`,
`src/lib/{queries,actions}/«area».ts`)

## Workflow

Walk the area as new user / returning user / error case → fix in priority
order (broken > misleading > empty/loading/error states > copy voice > visual
refinement) → empty states orient + invite the next action; skeletons match
real layout shapes; errors honest + recoverable → token-driven composition
only (extend `insights/charts.tsx` patterns for any viz; no chart libs, no
gradients) → confirm owner-scoping/entitlements untouched if near actions.

## Expected outputs

A polished area + before/after report; out-of-scope issues listed with file
refs.

**Files likely touched:** the area's `page.tsx`/`loading.tsx`/components,
shared `components/app/*` only if genuinely shared.

## Checks

`pnpm typecheck && pnpm lint && pnpm build`; manual pass at 375px + desktop,
light + dark, reduced motion, keyboard nav.

## Safety boundaries

One area per run; no schema/routes/dependencies; no action-logic rewrites
(flag instead); no restyling neighboring areas; no pushes.

## Report format

Before/after per fix (screenshots when possible) → out-of-scope findings →
verification results.

## Example invocation

> Run the cookd-dashboard-polish skill on /learning — the empty state is
> default-looking and the detail page's synthesis panel feels bolted on.
