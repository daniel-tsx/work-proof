# Skill Spec — cookd-marketing-assets

**Purpose:** produce review-ready launch assets — Product Hunt gallery, OG
concepts, social drafts, blog angles, Reddit-safe angles, Lemon Squeezy
imagery — grounded in the real product, published by nobody but Daniel.

**When to use:** preparing a launch moment or refreshing channel assets.
**When not to use:** publishing/scheduling (human-only), full blog posts
(`eastbase-blog-post` / blog-series skill), landing changes (landing skill).

## Required inputs

- Which assets, for which channel/moment, any deadline.
- Whether pricing/billing will be live at that moment (affects which shots
  and claims are valid).

## Required project docs

`docs/agents/playbooks/marketing-assets.md` (recipes + ground rules) ·
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §7–10 ·
`docs/features/DESIGN_SYSTEM.md` · `docs/architecture/logo-brand-notes.md`

## Workflow

Seed demo data locally (`pnpm db:seed`, `demo@cookd.work` / `cookd-demo`) →
capture the playbook's shot list at a consistent viewport into
`.preview-shots/` → draft channel copy from the §10 copy bank (per-platform
tone; Reddit angles disclose maker status + note sub rules) → OG/LS imagery
as `opengraph-image.tsx` variants or written specs inside the "year, kept"
system → assemble one review doc (`docs/agents/marketing-assets-«date».md`)
mapping each asset to destination + claim sources.

## Expected outputs

Screenshots + drafts + the review doc; zero published artifacts.

**Files likely touched:** `.preview-shots/*`,
`docs/agents/marketing-assets-«date».md`, optionally draft OG variants
(clearly marked).

## Checks

`pnpm typecheck && pnpm lint` if code (OG drafts) changed; visual check of
every screenshot for stray personal data.

## Safety boundaries

Nothing posted anywhere; demo data only on screen; no invented
traction/testimonials/press; prices/copy identical to `plans.ts` and
`/pricing`; no pushes.

## Report format

Ready assets (paths) → needs-Daniel's-judgment items → blocked/human-only
items → claim-source table.

## Example invocation

> Run the cookd-marketing-assets skill: Product Hunt gallery (6 shots) +
> tagline options + a first-comment draft, billing ON. Everything to
> .preview-shots/ and one review doc.
