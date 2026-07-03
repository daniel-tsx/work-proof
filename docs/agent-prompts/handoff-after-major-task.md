# Prompt — Handoff After Major Task

Append to any large task, or run standalone at the end of a session, so the
next agent starts warm. Best model: whichever did the work.
Copy everything below the line.

---

You have just completed significant work in the Cookd repository. Before
ending, produce a **handoff** so the next agent (any model) can continue
without re-discovery.

**Steps:**
1. Re-check `git status` + `git log --oneline` for the session's commits;
   confirm nothing uncommitted is left dangling (commit or explicitly list
   it).
2. Update the docs your work made stale (per
   `docs/agents/playbooks/architecture-update.md` update order — feature docs,
   `AGENT_START_HERE.md` tables, README env table, llms files, ROADMAP).
3. Write the handoff **into your final message** (and, only if the work spans
   multiple future sessions, also to `docs/agents/handoffs/«date»-«topic».md`
   — status: `historical` once consumed).

**Handoff format:**
1. **What was done** — outcome first, then notable decisions and why.
2. **Commits** — hash + one-liner each.
3. **What changed where** — files/areas, and which docs were updated.
4. **Verified vs assumed** — checks run (`typecheck`/`lint`/`build`/manual)
   and their results; anything you did not verify, stated plainly.
5. **Known issues / follow-ups** — with file refs and severity.
6. **Blocked / human-only** — anything waiting on Daniel (production config,
   accounts, legal, publishing).
7. **Recommended next task(s)** — and which reusable prompt in
   `docs/agent-prompts/` fits each.

**Rules:** no hedging or overclaiming — failed checks are reported with
output; docs updated in the same session as the behavior change; never push
unless Daniel asked.
