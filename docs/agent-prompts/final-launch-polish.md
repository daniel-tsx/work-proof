# Prompt — Final Launch Polish

Use before a public launch moment (PH/HN/X) or major update announcement.
Best model: Fable/Opus-tier. Copy everything below the line.

---

You are working in the Cookd repository (`www.cookd.work`, MVP,
pre-public-launch). Your task: a **final launch polish pass** — find and fix
what would embarrass the launch, and produce a launch verdict.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/final-launch-polish.md` (your method — follow its sweep
order), `docs/agents/PROJECT_QUALITY_BAR.md`, `docs/operations/DEPLOY.md`,
`docs/operations/SEO_LAUNCH_CHECKLIST.md`. Claude Code: run the
`eastbase-launch-check` skill as the readiness gate and the
`eastbase-premium-ui` skill for any UI fixes.

**Steps:** follow the playbook's sweep order: (1) core flow end-to-end locally
(signup → capture → strengthen → goals/learning → prep → brag doc → export);
(2) marketing pages; (3) app empty/loading/error states; (4) auth flows;
(5) billing surfaces in test mode; (6) legal/support/footer; (7) SEO/OG/llms
sync; (8) observability/console errors. Fix small-to-medium issues directly;
list large ones as blockers/follow-ups instead of half-fixing them.

**Scope boundaries:** polish, not features. No schema changes, no new
dependencies, no repositioning, no price changes. Production config
(domain/DNS, env vars, live webhook, Search Console, real email) is
**verify-read-only or list-for-Daniel** — never change it.

**Quality bar:** `docs/agents/PROJECT_QUALITY_BAR.md` is the standard — every
state designed, copy honest and Cookd-voiced, responsive + dark mode +
reduced-motion verified, owner-scoping untouched.

**Safety:** billing in test mode only; never run `db:seed` beyond local; no
real payments; don't print `.env` values; no pushing.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build` + manual `pnpm dev`
pass of everything you touched. No test suite exists — say so, don't claim
tests pass.

**Git:** one commit per coherent fix group (e.g. `fix(app): polish empty
states for launch`), conventional messages.

**Report — launch verdict format:**
1. Verdict: Ready / Ready with caveats / Not ready.
2. Blockers (P0/P1) — fixed or still open, with file refs.
3. Follow-ups (P2/P3).
4. What was fixed in this pass (per commit).
5. Human-only checklist for Daniel (production items, in order).
6. Verified vs assumed — be explicit.
