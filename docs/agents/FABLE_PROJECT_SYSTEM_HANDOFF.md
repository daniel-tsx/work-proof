# Fable Project System — Handoff

Status: **current** · Written: **2026-07-03** · Author: Claude Fable 5

The record of the 2026-07-03 pass that built Cookd's agent operating system —
what was inspected, what changed, and where to go next. Consume this, then
work from [`../../AGENTS.md`](../../AGENTS.md) + the prompts.

## What was inspected

The full repo at commit `a5b7ada` (main, clean tree): `package.json`
(Next 16.2.9 / React 19.2.4 / Drizzle / BetterAuth / Gemini via AI SDK /
Lemon Squeezy / Sentry / PostHog / Upstash), all route groups under
`src/app`, `src/lib` (queries/actions/ai/billing/admin/observability),
`src/db/schema` + migrations `0000`–`0007`, `public/` (llms files, discovery
JSON), all 19 Markdown docs, the 17-page HTML architecture reference, branch
state, and the marketing/SEO surfaces. Key confirmation: **all feature
branches are merged into main** — admin, observability, Gemini migration,
Upstash, work-memory — and the app is deployed at `www.cookd.work`
(pre-public-launch).

## What was cleaned up

Full detail in [`DOCS_AUDIT_AND_CLEANUP.md`](DOCS_AUDIT_AND_CLEANUP.md):

- Archived the superseded 2026-06-21 marketing plan →
  `docs/archive/strategy/` (its replacement had said "this replaces prior
  content" while both were marked `current`).
- Retargeted `SEO_LAUNCH_CHECKLIST.md`'s four references to the new plan's
  section numbers.
- Fixed six stale "3D hero seal / R3F / `HERO_3D_ENABLED`" references
  (removed 2026-07-02) across the HTML reference + `logo-brand-notes.md`.
- Corrected `docs/README.md` (now the full index) and
  `AGENT_START_HERE.md`'s stale "empty folder" claims; added the agent-system
  pointer to its read order.
- Nothing deleted; consistency sweep found names/emails/domain/AI-provider
  references all clean and zero invented-traction claims.

## Source of truth, now

- **Operating guide:** [`../../AGENTS.md`](../../AGENTS.md) (rewritten — was a
  duplicate of `CLAUDE.md`; behavioral guidance stays in `CLAUDE.md`).
- **Current truth:** [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md)
  (unchanged role).
- **Orientation:** [`REPO_KNOWLEDGE_MAP.md`](REPO_KNOWLEDGE_MAP.md) ·
  **standard:** [`PROJECT_QUALITY_BAR.md`](PROJECT_QUALITY_BAR.md) ·
  **short onboarding:** [`FUTURE_AGENT_ONBOARDING.md`](FUTURE_AGENT_ONBOARDING.md).
- **Marketing:** `docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` (the only
  current plan).

## Ready to use

- **7 playbooks** in [`playbooks/`](playbooks/): landing redesign, final
  launch polish, content audit, AI discoverability, security & access review
  (defensive), architecture update, marketing assets.
- **12 copy-paste prompts** in
  [`../agent-prompts/`](../agent-prompts/README.md) (catalog has model tiers +
  risk levels). Each encodes reading list, scope, safety, checks, git
  behavior, and report format.
- **10 skill specs** in [`../skills/specs/`](../skills/README.md), written to
  convert into Claude Code / Eastbase plugin skills; they compose with the
  studio skills (`eastbase-premium-ui`, `eastbase-launch-check`,
  `eastbase-review-pr`, `eastbase-blog-post`) rather than replace them.

## Model routing for this project

- **Fable-class (high judgment):** landing directions, positioning shifts,
  launch verdicts, quality-bar arbitration, marketing-asset concepts.
- **Opus-class (strong implementation):** redesign implementation, security
  fixes, billing/auth changes, complex features.
- **Sonnet-class (everyday):** content audits, doc refreshes, discoverability
  sync, single-area polish, blog drafting from a plan.
- **Codex-class (code-focused):** mechanical implementation from a clear
  spec, scripts, screenshot capture.

## Human-only (standing list)

Domain/DNS · production env vars · live Lemon Squeezy store/webhook · real
payments/refunds · Resend sender verification · Google OAuth console · legal
sign-off on `/terms` `/privacy` `/refund-policy` · Search Console/Bing
submission · publishing or announcing anywhere · deleting the stale git
branches (all merged; `fix/meter-pro-ai-usage`'s behavior already on main).

## Recommended next tasks (in rough order)

1. **Security readiness review** before launch —
   [`../agent-prompts/security-readiness-review.md`](../agent-prompts/security-readiness-review.md)
   (Opus/Fable-class). The goals/learning/rubrics cross-entity links are the
   newest, least-reviewed surface.
2. **Final launch polish** —
   [`../agent-prompts/final-launch-polish.md`](../agent-prompts/final-launch-polish.md);
   produces the launch verdict + Daniel's manual checklist.
3. **AI-discoverability audit** —
   [`../agent-prompts/ai-agent-discoverability-audit.md`](../agent-prompts/ai-agent-discoverability-audit.md);
   the llms files predate the work-memory features' final shape.
4. **Marketing assets prep** (PH gallery + social drafts) —
   [`../agent-prompts/marketing-assets-prep.md`](../agent-prompts/marketing-assets-prep.md).
5. **Blog series plan** —
   [`../agent-prompts/blog-series-for-product.md`](../agent-prompts/blog-series-for-product.md)
   (publishes on Eastbase Lab).
6. **Feature polish sweeps** on the newest areas (`/capture`, `/goals`,
   `/learning`) —
   [`../agent-prompts/feature-polish.md`](../agent-prompts/feature-polish.md).
7. **Human:** legal-page review, Resend domain sender, Upstash in production,
   Search Console — per `DEPLOY.md` + `SEO_LAUNCH_CHECKLIST.md`.
8. **After launch:** context refresh —
   [`../agent-prompts/project-context-refresh.md`](../agent-prompts/project-context-refresh.md)
   to fold launch learnings back into the docs.

## Standing instruction

Every major task from now on starts from **`AGENTS.md` → `AGENT_START_HERE.md`
→ the matching playbook/prompt → `PROJECT_QUALITY_BAR.md` before "done"** —
and ends with the handoff format. If a prompt or playbook fights the code,
the code wins; fix the doc in the same session.
