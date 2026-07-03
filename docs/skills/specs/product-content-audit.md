# Skill Spec — cookd-content-audit

**Purpose:** keep every user-facing word in Cookd true, current, and in the
product voice (private, kept, evidence — never hype).

**When to use:** after feature/pricing changes, before launch moments, or on a
cadence; whenever copy drift is suspected.
**When not to use:** layout/design changes (landing or dashboard skills),
long-form blog content (`eastbase-blog-post`), legal rewrites (human).

## Required inputs

- Trigger ("pricing changed", "quarterly pass") and any surfaces to prioritize.

## Required project docs

`docs/agents/playbooks/product-content-audit.md` (method + hard rules) ·
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §3/§4/§10 (approved language)

## Workflow

Audit in playbook order: landing four-beat story → `/example` realism →
pricing surfaces vs `src/lib/billing/plans.ts` → FAQs (text + JSON-LD) → app
UI copy (empty states, upgrade prompts, errors) → legal/trust pages (flag
legal-judgment items, don't resolve) → `src/lib/seo.ts` + per-page metadata →
`public/llms.txt` / `llms-full.txt` / `ai-discovery.json`. Fix drift and voice
violations; change every fact in **all** its mirrors in the same commit.

## Expected outputs

Copy fixes + a per-surface report (clean / fixed with before→after / flagged).

**Files likely touched:** `src/app/(marketing)/**`, `src/lib/seo.ts`,
feature components' strings, `public/llms*.txt`, `public/ai-discovery.json`.

## Checks

`pnpm typecheck && pnpm lint && pnpm build`; changed pages viewed at 375px +
desktop, both themes.

## Safety boundaries

Never invent traction/testimonials/guarantees; AI described as grounded
drafting only; names exact (Cookd / Eastbase Studio / support@eastbase.studio
/ www.cookd.work); prices only from `plans.ts`; no pushes.

## Report format

Per surface: verdict + key before→after lines → claims removed and why →
items flagged for Daniel → checks run.

## Example invocation

> Run the cookd-content-audit skill. We just changed the Free plan cap — make
> sure every surface (pricing page, landing FAQ, JSON-LD, llms files, upgrade
> prompts) tells the same story.
