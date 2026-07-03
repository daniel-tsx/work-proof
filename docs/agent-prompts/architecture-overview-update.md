# Prompt — Architecture Overview Update

Use after feature/service changes to bring the architecture docs back to
truth. Best model: Sonnet-tier. Copy everything below the line.

---

You are working in the Cookd repository. Since the architecture docs were last
verified, the following changed: **«LIST THE CHANGES, or "unknown — diff the
recent git log against the docs"»**. Your task: bring the architecture
documentation back to truth.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/architecture-update.md` (your method — follow its
update order), `docs/README.md` (doc rules).

**Steps:** per the playbook: (1) update the affected `docs/features/*.md`
doc(s) from the code; (2) update `docs/AGENT_START_HERE.md` tables (stack,
source-of-truth map, env vars, routes); (3) root `README.md` env/feature
sections; (4) `.env.example` for new/removed vars; (5) downstream copies —
`public/llms*.txt` + `ai-discovery.json` (features/pricing/URLs),
`docs/operations/DEPLOY.md` (env/runtime), `docs/agents/REPO_KNOWLEDGE_MAP.md`
(routes/services); (6) the HTML reference pages in `docs/architecture/`
surgically, or add a dated stale-note if drift is too broad to fix honestly;
(7) `docs/strategy/ROADMAP.md` shipped section.

**Scope boundaries:** docs and `.env.example` only — no product code. Derive
every statement from code you read, not from commit messages. Keep each doc's
structure and status line; archive (never delete) anything superseded.

**Safety:** no production; no pushes; don't print `.env` values.

**Checks:** `pnpm typecheck && pnpm lint` (prove docs-only). Click-check the
internal links you touched.

**Git:** one commit: `docs: update architecture docs for «change»`.

**Report:** which docs changed and which facts; pre-existing drift found
beyond your trigger (fixed or flagged); whether the HTML reference is now true
or stale-noted.
