# Prompt — AI-Agent Discoverability Audit

Use on a cadence or after feature/pricing/positioning changes, so AI
assistants describe Cookd accurately. Best model: Sonnet-tier.
Copy everything below the line.

---

You are working in the Cookd repository. Cookd ships an agent-readable layer —
`/llms.txt`, `/llms-full.txt`, `/ai-discovery.json` (static files in
`public/`) — plus JSON-LD, robots, and sitemap. Your task: audit this layer
for accuracy, clarity, and sync with the code, and fix drift.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/ai-agent-discoverability.md` (your method),
`docs/operations/ai-discoverability.md` (the layer's design + sync table),
`docs/operations/SEO_LAUNCH_CHECKLIST.md`.

**Steps:**
1. Fact-check all three llms files against code: features vs real routes,
   pricing vs `src/lib/billing/plans.ts`, URLs vs `src/app/sitemap.ts`,
   contact vs footer/legal, limitations vs MVP scope (no teams/integrations/
   notifications).
2. Verify homepage + pricing JSON-LD matches visible content.
3. Cold-reader test: from `/llms.txt` alone, can an agent state what Cookd is,
   who it's for, pricing, and what not to claim? Sharpen if not.
4. Boundary check: discovery files describe **public** surfaces only — no app
   internals, admin, or env details.
5. robots/sitemap: new public pages present; private routes disallowed +
   `noindex`.
6. Extend `agent_guidance.do_not_claim` in `ai-discovery.json` if new
   misconception risks exist (e.g. new Pro features being described as free).

**Scope boundaries:** the three public files, JSON-LD blocks, robots/sitemap
only. No marketing rewrites, no new discovery surfaces, no spam tactics
(keyword stuffing, fake FAQs, agent-only content that differs from human
content).

**Safety:** truth only — never add metrics/integrations/guarantees the code
doesn't back; no production; no pushes.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`;
`node -e "JSON.parse(require('fs').readFileSync('public/ai-discovery.json'))"`.

**Git:** one commit: `fix(seo): sync AI-discoverability layer with current
product`.

**Report:** per file — clean / fixed (which facts); drift sources (what code
change wasn't mirrored); do-not-claim additions; anything needing Daniel
(positioning-level rewording).
