# Agent Prompts — Catalog

Status: **current** · Last updated: **2026-07-03**

Copy-paste-ready prompts for recurring Cookd tasks. Each file has a short
header (when to use, best model) and the paste-ready prompt below a horizontal
rule. Every prompt already encodes the project's reading list, scope
boundaries, safety rules, checks, git behavior, and report format — paste it
whole, fill any «PLACEHOLDERS», and go.

## Model guidance (tiers, not names)

- **High-judgment** (Fable-class): design direction, positioning, premium
  polish, strategic docs, security judgment calls.
- **Strong implementation** (Opus-class): complex builds, redesign
  implementation, auth/billing/security fixes.
- **Everyday implementation** (Sonnet-class): routine polish, content and doc
  updates, audits with clear methods.
- **Code-focused** (Codex-class): mechanical implementation, scripts,
  screenshot automation.

When in doubt, up-tier judgment work and down-tier mechanical work.

## Catalog

| Prompt | Use case | Best tier | Risk | Key docs it reads | Typical output |
| --- | --- | --- | --- | --- | --- |
| [`project-context-refresh.md`](project-context-refresh.md) | Re-verify docs vs code after big changes | Everyday | Low | AGENT_START_HERE, knowledge map, architecture playbook | Updated docs + drift report, 1 commit |
| [`landing-design-directions.md`](landing-design-directions.md) | Explore 3–5 new landing directions | High-judgment | Low (isolated prototypes) | Landing playbook, DESIGN_SYSTEM, marketing plan §3–4, archived directions | Prototypes + directions doc + recommendation |
| [`full-landing-redesign.md`](full-landing-redesign.md) | Implement the chosen direction | High-judgment / Strong | **High** (public pages + SEO) | Landing playbook, SEO checklist, chosen prototype | New landing + aligned marketing surfaces, multi-commit |
| [`final-launch-polish.md`](final-launch-polish.md) | Pre-launch sweep + verdict | High-judgment / Strong | Medium | Launch playbook, quality bar, DEPLOY, SEO checklist | Fixes + launch verdict (blockers vs follow-ups) |
| [`product-content-audit.md`](product-content-audit.md) | Copy truth + voice pass | Everyday | Medium (public claims) | Content playbook, marketing plan §3/§4/§10 | Copy fixes + before/after report |
| [`ai-agent-discoverability-audit.md`](ai-agent-discoverability-audit.md) | Sync llms/JSON-LD/robots with reality | Everyday | Low | Discoverability playbook + ops doc | Synced discovery files, 1 commit |
| [`security-readiness-review.md`](security-readiness-review.md) | Defensive access/data review | Strong / High-judgment | Medium (touches auth/billing code) | Security playbook, Upstash API review, BILLING, ADMIN | Findings by severity + surgical fixes |
| [`architecture-overview-update.md`](architecture-overview-update.md) | Bring architecture docs back to truth | Everyday | Low | Architecture playbook | Updated docs, 1 commit |
| [`marketing-assets-prep.md`](marketing-assets-prep.md) | PH/OG/social/blog/LS assets for review | High-judgment (concepts) + Code-focused (capture) | Low (nothing published) | Marketing-assets playbook, plan §7–10 | Screenshots + drafts + review doc |
| [`blog-series-for-product.md`](blog-series-for-product.md) | Plan 6–10 post series (Eastbase Lab) | High-judgment | Low | Marketing plan §9–10, SEO checklist §8 | `BLOG_SERIES_PLAN.md` + first-post pick |
| [`feature-polish.md`](feature-polish.md) | Raise one app area to the quality bar | Everyday / Strong | Medium (app UI) | Quality bar, DESIGN_SYSTEM, area code | Polished area + before/after report |
| [`handoff-after-major-task.md`](handoff-after-major-task.md) | Consistent end-of-session handoff | Any (whoever did the work) | Low | — | Structured handoff + doc updates |

## Rules for every prompt run

- The prompt supplements — never overrides — [`../../AGENTS.md`](../../AGENTS.md)
  and [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md).
- **Risk = High** means: get explicit confirmation of scope from Daniel before
  running, and prefer a higher-tier model.
- Prompts encode today's routes/docs/prices by reference, not by value — if a
  prompt names a file that no longer exists, fix the prompt in the same
  session (they're docs too).

## Adding a prompt

Copy the structure of an existing file (header → `---` → Context / Goal /
Read first / Steps / Scope boundaries / Quality bar / Safety / Checks / Git /
Report), keep it Cookd-specific, and add a row to the catalog table.
