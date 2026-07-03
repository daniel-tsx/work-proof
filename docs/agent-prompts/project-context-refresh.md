# Prompt — Project Context Refresh

Use after major changes (new feature, integration swap, repositioning) to
re-verify the docs against the code. Best model: Sonnet-tier or better.
Copy everything below the line.

---

You are working in the Cookd repository (`work-proof`) — a private work-memory
tool by Eastbase Studio that turns captured wins/goals/learning into career
evidence. Your task is a **context refresh**: re-verify the agent docs against
the current code and fix drift. This is a docs task — do not change product
code.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/REPO_KNOWLEDGE_MAP.md`, `docs/agents/playbooks/architecture-update.md`,
`docs/README.md`.

**Steps:**
1. `git status` and recent `git log` — understand what shipped since the docs'
   "Last verified" dates.
2. Verify `docs/AGENT_START_HERE.md` against code: stack table (versions from
   `package.json`), route list (`src/app/**`), env-var table (`.env.example` +
   `process.env.*` usages), source-of-truth map. Fix drift; bump "Last
   verified" only if you verified the whole table.
3. Verify `docs/agents/REPO_KNOWLEDGE_MAP.md` (routes, services, risks) and
   the root `README.md` env/feature sections the same way.
4. Verify each `docs/features/*.md` doc whose system changed; update facts
   surgically, preserving each doc's structure.
5. Check `public/llms.txt`, `public/llms-full.txt`, `public/ai-discovery.json`
   against features/pricing/URLs (pricing truth: `src/lib/billing/plans.ts`).
6. Update `docs/strategy/ROADMAP.md` (shipped vs deferred) if features landed.
7. If any doc is now superseded, move it to `docs/archive/` with a
   `superseded` status + pointer; record decisions in
   `docs/agents/DOCS_AUDIT_AND_CLEANUP.md`.

**Scope boundaries:** docs, llms files, and status lines only. No refactors,
no product-code changes, no new doc types. Never delete docs — archive.

**Safety:** don't print `.env` values; don't touch production; no pushing.

**Checks:** `pnpm typecheck && pnpm lint` (should be untouched by docs-only
changes — run to prove it).

**Git:** one commit: `docs: refresh agent docs against current code`.

**Report:** per doc — verified-unchanged / updated (which facts) / archived;
any code-vs-docs conflicts found (code wins); anything you couldn't verify and
left flagged.
