# Skill Spec — cookd-landing-redesign

**Purpose:** explore and/or implement premium landing directions for Cookd
without breaking its positioning, SEO wiring, or "Editorial Archive" signature.

**When to use:** Daniel asks to redesign, re-direction, or significantly
restructure `/`, `/pricing`, or `/example`.
**When not to use:** copy tweaks (content-audit skill), small visual fixes
(`eastbase-premium-ui` directly), or app UI (dashboard-polish skill).

**Composes with:** `eastbase-premium-ui` (required method layer); Cookd's
signature lives in `docs/features/DESIGN_SYSTEM.md` + `globals.css`.

## Required inputs

- Mode: **explore** (3–5 direction prototypes) or **implement** (a chosen
  direction — name + prototype/doc link required).
- Any positioning changes approved since
  `docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §3–4.

## Required project docs

`docs/agents/playbooks/landing-redesign.md` (the method) ·
`docs/features/DESIGN_SYSTEM.md` · marketing plan §3–4 ·
`docs/operations/SEO_LAUNCH_CHECKLIST.md` ·
`docs/archive/ui/FABLE_LANDING_DIRECTIONS.md` (prior art — don't repeat it)

## Workflow

**Explore:** isolated prototypes under `/design-directions/*` (noindex,
production untouched) → structurally distinct concepts on Cookd tokens with
real messaging copy → directions write-up + self-review + ranked
recommendation → stop for Daniel's pick.

**Implement:** rebuild `(marketing)/page.tsx` from the chosen direction with
proper components → preserve metadata/JSON-LD/FAQ/pricing-from-`plans.ts`/
footer links → extend voice to `/pricing`, `/example`, OG image, `seo.ts` as
consistency requires → sync llms files if the pitch changed → delete
prototypes, archive the directions doc, update DESIGN_SYSTEM if the signature
grew.

## Expected outputs

Explore: prototypes + directions doc + recommendation. Implement: the new
landing + aligned surfaces + archived exploration docs.

**Files likely touched:** `src/app/(marketing)/**`,
`src/components/marketing/**`,
`public/marketing/social/cookd-open-graph-1200x630.png`,
`src/app/layout.tsx`, `src/lib/seo.ts`, `public/llms*.txt`,
`docs/features/DESIGN_SYSTEM.md`, `docs/archive/ui/*`.

## Checks

`pnpm typecheck && pnpm lint && pnpm build`; browser pass at 375/768/desktop,
light+dark, reduced-motion; JSON-LD validity.

## Safety boundaries

No gradient backgrounds / off-token colors / invented traction; no new heavy
dependencies; explore mode never touches production pages; no pushes.

## Report format

Per-surface changes → copy/positioning decisions → SEO surfaces verified →
docs updated → screenshots → follow-ups.

## Example invocation

> Use the cookd-landing-redesign skill in explore mode: 4 directions that push
> the "kept evidence" idea harder than the current year-spine. Don't touch the
> live landing.
