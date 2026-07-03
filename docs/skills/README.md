# Skill Specs — Cookd

Status: **current** · Last updated: **2026-07-03**

Project-specific **skill specifications** — detailed enough to convert into
Claude Code / Eastbase plugin skills later, useful today as structured task
definitions. This repo has no `.claude/skills/` structure yet (only
`.claude/launch.json`), so these stay specs until converted.

## Relationship to the rest of the system

- **Playbooks** (`docs/agents/playbooks/`) hold the *method*. Specs reference
  them rather than duplicating steps.
- **Prompts** (`docs/agent-prompts/`) are the *paste-ready invocations* for
  today. Each spec lists its matching prompt.
- **Studio skills** (Eastbase plugin: `eastbase-premium-ui`,
  `eastbase-launch-check`, `eastbase-review-pr`, `eastbase-blog-post`) are the
  cross-project layer. A Cookd skill built from these specs should *compose
  with* those, adding Cookd's specifics (routes, docs, voice, gates) — never
  replacing them.

## Specs

| Spec | Converts to | Matching prompt |
| --- | --- | --- |
| [`specs/project-launch-check.md`](specs/project-launch-check.md) | Cookd launch-readiness gate | `final-launch-polish.md` |
| [`specs/landing-premium-redesign.md`](specs/landing-premium-redesign.md) | Landing exploration + implementation | `landing-design-directions.md` / `full-landing-redesign.md` |
| [`specs/product-content-audit.md`](specs/product-content-audit.md) | Copy truth + voice auditor | `product-content-audit.md` |
| [`specs/ai-agent-discoverability-audit.md`](specs/ai-agent-discoverability-audit.md) | llms/JSON-LD sync checker | `ai-agent-discoverability-audit.md` |
| [`specs/security-readiness-review.md`](specs/security-readiness-review.md) | Defensive access review | `security-readiness-review.md` |
| [`specs/architecture-overview-diagram.md`](specs/architecture-overview-diagram.md) | Architecture docs updater | `architecture-overview-update.md` |
| [`specs/marketing-assets-prep.md`](specs/marketing-assets-prep.md) | Launch assets producer | `marketing-assets-prep.md` |
| [`specs/blog-series-planner.md`](specs/blog-series-planner.md) | Content series planner | `blog-series-for-product.md` |
| [`specs/dashboard-polish.md`](specs/dashboard-polish.md) | App-area polish pass | `feature-polish.md` |
| [`specs/handoff-generator.md`](specs/handoff-generator.md) | Session handoff writer | `handoff-after-major-task.md` |

## Converting a spec into a real skill

1. Create the skill folder per current Claude Code plugin conventions
   (`SKILL.md` with name/description frontmatter + instructions).
2. The spec's **When to use / When not to use** becomes the trigger
   description — keep it tight so the skill doesn't fire on ordinary work.
3. The spec's workflow becomes the instruction body; keep file paths and doc
   references literal (they're this repo's).
4. Safety boundaries and report format go in verbatim — they're the contract.
5. Test on a real task; refine the trigger wording before relying on it.
