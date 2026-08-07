# Cookd Documentation

Status: **current** · Last updated: **2026-07-13**

Start with [`AGENT_START_HERE.md`](AGENT_START_HERE.md) (current truth) and the
root [`AGENTS.md`](../AGENTS.md) (operating guide + task→docs matrix). New to
the project? [`agents/FUTURE_AGENT_ONBOARDING.md`](agents/FUTURE_AGENT_ONBOARDING.md)
is the five-minute version.

## Folder layout

| Folder | Purpose |
| --- | --- |
| `./` (root) | Onboarding + this index |
| `agents/` | The agent operating system: knowledge map, quality bar, onboarding, docs audit, playbooks, handoffs |
| `agent-prompts/` | Copy-paste-ready prompts for recurring tasks (see its catalog README) |
| `skills/` | Project skill specs, convertible to Claude Code / Eastbase plugin skills |
| `features/` | Canonical "how it works now" — one doc per system |
| `operations/` | Runbooks: deploy, SEO launch, AI discoverability |
| `architecture/` | Decision reviews (Upstash, Cloudflare), brand notes, and a browsable HTML reference |
| `strategy/` | Roadmap + the current marketing plan |
| `archive/` | Superseded/historical docs (`implementation/`, `reviews/`, `strategy/`, `ui/`) — moved, never deleted |

## Start here

- [`AGENT_START_HERE.md`](AGENT_START_HERE.md) — current truth: stack, env,
  source-of-truth map, work rules. Read every session.
- [`../AGENTS.md`](../AGENTS.md) — project identity, operating principles,
  task→docs matrix, guardrails, commands.
- [`agents/FUTURE_AGENT_ONBOARDING.md`](agents/FUTURE_AGENT_ONBOARDING.md) —
  the short onboarding: standard, common mistakes, how to pick a prompt.
- [`agents/REPO_KNOWLEDGE_MAP.md`](agents/REPO_KNOWLEDGE_MAP.md) — one-page
  orientation: product, routes, key files, services, risks.
- [`agents/PROJECT_QUALITY_BAR.md`](agents/PROJECT_QUALITY_BAR.md) — what
  "done" means, with pass/fail examples. Apply before finishing any task.

## Agent system

- [`agents/playbooks/`](agents/playbooks/) — methods for recurring work:
  [landing redesign](agents/playbooks/landing-redesign.md) ·
  [final launch polish](agents/playbooks/final-launch-polish.md) ·
  [product content audit](agents/playbooks/product-content-audit.md) ·
  [AI-agent discoverability](agents/playbooks/ai-agent-discoverability.md) ·
  [security & access review](agents/playbooks/security-and-access-review.md) ·
  [architecture update](agents/playbooks/architecture-update.md) ·
  [marketing assets](agents/playbooks/marketing-assets.md)
- [`agent-prompts/README.md`](agent-prompts/README.md) — the prompt catalog
  (12 prompts with model tiers, risk levels, outputs).
- [`skills/README.md`](skills/README.md) — 10 skill specs + conversion guide.
- [`agents/DOCS_AUDIT_AND_CLEANUP.md`](agents/DOCS_AUDIT_AND_CLEANUP.md) —
  the 2026-07-03 docs audit: every doc's classification and why.
- [`agents/FABLE_PROJECT_SYSTEM_HANDOFF.md`](agents/FABLE_PROJECT_SYSTEM_HANDOFF.md)
  — how this system was built and the recommended next tasks.

## Feature / system docs (canonical)

- [`features/ARCHITECTURE.md`](features/ARCHITECTURE.md) — stack, routing,
  layers, data-access rules, AI layer, future integration points.
- [`features/AI.md`](features/AI.md) — every AI flow, grounding rules, how to
  add one.
- [`features/BILLING.md`](features/BILLING.md) — Free/Pro plans, entitlements,
  webhook security, gating points.
- [`features/DESIGN_SYSTEM.md`](features/DESIGN_SYSTEM.md) — the "Editorial
  Archive" signature: tokens, utilities, charts, states, motion. Required for
  any UI work.
- [`features/EMAIL.md`](features/EMAIL.md) — transactional email: the send
  layer, the shared email-safe template system, previews, and tests.
- [`features/OBSERVABILITY.md`](features/OBSERVABILITY.md) — Sentry + PostHog
  + Vercel wiring, event taxonomy, privacy posture.
- [`features/ADMIN.md`](features/ADMIN.md) — the `/admin` console: gating,
  routes, safe actions.

## Operations

- [`operations/DEPLOY.md`](operations/DEPLOY.md) — Vercel + Neon production
  runbook and gotchas.
- [`operations/SECURITY_ABUSE_PROTECTION.md`](operations/SECURITY_ABUSE_PROTECTION.md) —
  current sensitive-operation inventory, rate limits, Turnstile, email/cron
  safety, environment requirements, tests, and manual edge rules.
- [`operations/AI_PROVIDER_ROLLOUT.md`](operations/AI_PROVIDER_ROLLOUT.md) —
  direct OpenAI activation, Luna/Terra evaluation gates, monitoring, and rollback.
- [`operations/SEO_LAUNCH_CHECKLIST.md`](operations/SEO_LAUNCH_CHECKLIST.md) —
  what SEO is in code + the manual launch steps.
- [`operations/ai-discoverability.md`](operations/ai-discoverability.md) — the
  `/llms.txt` · `/llms-full.txt` · `/ai-discovery.json` layer and its sync
  rules.
- [`operations/TYPESCRIPT.md`](operations/TYPESCRIPT.md) — why TypeScript 7 and
  6 are both installed, which command uses which, and how to drop the TS 6
  alias.

## Architecture references & decisions

- [`architecture/api-review-upstash.md`](architecture/api-review-upstash.md) —
  superseded original Upstash/cache decision record.
- [`architecture/cloudflare-review.md`](architecture/cloudflare-review.md) —
  superseded original DNS/R2/Cloudflare decision record.
- [`architecture/instant-navigation-review.md`](architecture/instant-navigation-review.md) —
  route-by-route navigation matrix and why Cache Components / Partial
  Prefetching stay off for now.
- [`architecture/logo-brand-notes.md`](architecture/logo-brand-notes.md) — the
  kept-ledger seal: rationale + asset map.
- [`architecture/index.html`](architecture/index.html) — browsable HTML
  reference (15 topic pages). A dated snapshot: **reference, not truth** — the
  Markdown docs + code win on conflict.

## Strategy

- [`strategy/ROADMAP.md`](strategy/ROADMAP.md) — what shipped, what's
  deferred.
- [`strategy/LAUNCH_MARKETING_PLAN_2026.md`](strategy/LAUNCH_MARKETING_PLAN_2026.md)
  — **the** marketing plan (positioning §3, messaging §4, assets §7, launch
  sequence §8, channels §9, copy bank §10, pricing §11, analytics §12).

## Archive

- [`archive/strategy/MARKETING_PLAN_2026-06-21.md`](archive/strategy/MARKETING_PLAN_2026-06-21.md)
  — the first marketing plan; superseded by `LAUNCH_MARKETING_PLAN_2026.md`.
- [`archive/ui/FABLE_LANDING_DIRECTIONS.md`](archive/ui/FABLE_LANDING_DIRECTIONS.md)
  + [`archive/ui/FABLE_LANDING_DIRECTIONS_REVIEW.md`](archive/ui/FABLE_LANDING_DIRECTIONS_REVIEW.md)
  — the 2026-07 landing exploration; "A Year, Kept" won and shipped.
- `archive/implementation/`, `archive/reviews/` — empty, reserved (`.gitkeep`).

## Maintenance rules

- **One current source-of-truth doc per feature**, kept in `features/`.
- **Trust code over docs.** On conflict, fix the doc to match code and note it.
- **Every doc states its status** in the first lines: `current`, `planned`,
  `shipped`, `historical`, or `superseded`.
- **Update docs** when you change architecture, routes/APIs, env vars, DB
  schema, auth/security behavior, or user-visible feature behavior — see
  [`agents/playbooks/architecture-update.md`](agents/playbooks/architecture-update.md)
  for the full update order.
- **Archive, never delete.** Superseded docs move to `archive/` with a status
  flip and a pointer to their replacement; record the decision in
  [`agents/DOCS_AUDIT_AND_CLEANUP.md`](agents/DOCS_AUDIT_AND_CLEANUP.md).
