# Skill Spec — cookd-ai-discoverability-audit

**Purpose:** keep Cookd's agent-readable layer (`/llms.txt`, `/llms-full.txt`,
`/ai-discovery.json`, JSON-LD, robots/sitemap) accurate so AI systems
describe and recommend it correctly.

**When to use:** after feature/pricing/positioning changes, new public pages,
or on a cadence.
**When not to use:** general copywriting (content-audit skill), SEO strategy
changes (human + marketing plan), adding new discovery surfaces (propose
first).

## Required inputs

- What changed since the last sync (or "unknown — diff against code").

## Required project docs

`docs/agents/playbooks/ai-agent-discoverability.md` (method) ·
`docs/operations/ai-discoverability.md` (design + sync table) ·
`docs/operations/SEO_LAUNCH_CHECKLIST.md`

## Workflow

Fact-check the three llms files against code (features vs routes, pricing vs
`plans.ts`, URLs vs `sitemap.ts`, contact vs footer, limitations vs MVP
scope) → verify JSON-LD matches visible content → cold-reader test on
`/llms.txt` → public/private boundary check → robots/sitemap coverage for
new routes → extend `agent_guidance.do_not_claim` for new misconception risks.

## Expected outputs

Synced discovery files + a drift report naming which code change wasn't
mirrored.

**Files likely touched:** `public/llms.txt`, `public/llms-full.txt`,
`public/ai-discovery.json`, `src/app/{robots,sitemap}.ts`, JSON-LD blocks in
`(marketing)` pages.

## Checks

`pnpm typecheck && pnpm lint && pnpm build`;
`node -e "JSON.parse(require('fs').readFileSync('public/ai-discovery.json'))"`.

## Safety boundaries

Truth only — nothing the code doesn't back; no spam tactics (stuffing, fake
FAQs, divergent agent-only content); private routes never described; no
pushes.

## Report format

Per file: clean / fixed (facts) → drift sources → do-not-claim additions →
open questions for Daniel.

## Example invocation

> Run the cookd-ai-discoverability-audit skill — we shipped the goals +
> learning features and new Pro gates since the llms files were written.
