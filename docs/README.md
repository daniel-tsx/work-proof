# Cookd Documentation

Status: **current**

Start with [`AGENT_START_HERE.md`](AGENT_START_HERE.md) — it's the onboarding doc
for any human or AI agent: current source of truth, what to read, and how to
verify each system against the code.

## Folder layout

| Folder | Purpose | Current contents |
| --- | --- | --- |
| `./` (root) | Onboarding + this index | `AGENT_START_HERE.md`, `README.md` |
| `architecture/` | Standalone HTML architecture reference (open in a browser) | `index.html` + 15 topic pages + `assets/style.css` |
| `features/` | Current feature / system guides — the canonical "how it works now" | `ADMIN.md`, `ARCHITECTURE.md`, `AI.md`, `BILLING.md`, `DESIGN_SYSTEM.md`, `OBSERVABILITY.md` |
| `operations/` | Runbooks: setup, testing, observability, deploy, security ops | `DEPLOY.md`, `SEO_LAUNCH_CHECKLIST.md`, `ai-discoverability.md` |
| `strategy/` | Roadmap / product / growth planning that still guides decisions | `ROADMAP.md`, `MARKETING_PLAN.md` |
| `archive/implementation/` | Completed implementation plans | *(empty)* |
| `archive/reviews/` | Old audits, code/security reviews | *(empty)* |
| `archive/ui/` | Shipped UI revamp specs / mockups | *(empty)* |

Empty folders carry a `.gitkeep` so the structure is committed and obvious to the
next agent. Remove it when you add the first real doc.

## Current docs

- [`AGENT_START_HERE.md`](AGENT_START_HERE.md) — onboarding + source-of-truth map.
- [`architecture/index.html`](architecture/index.html) — browsable HTML architecture
  reference (system overview, data flow, database, auth, security, billing, API,
  AI, frontend/backend, integrations, environment, deployment, testing,
  maintenance). Derived from code; complements the Markdown feature docs.
- [`features/ARCHITECTURE.md`](features/ARCHITECTURE.md) — stack, routing, layers,
  data-access rules, AI layer, future integration points.
- [`features/AI.md`](features/AI.md) — the AI flows, grounding rules, and how to
  add a new one.
- [`features/DESIGN_SYSTEM.md`](features/DESIGN_SYSTEM.md) — design tokens, shadcn
  config, base-ui conventions, styling rules.
- [`features/OBSERVABILITY.md`](features/OBSERVABILITY.md) — Sentry + PostHog +
  Vercel logging strategy, event taxonomy, and privacy posture.
- [`features/ADMIN.md`](features/ADMIN.md) — the `/admin` dashboard: access
  gating, routes, cross-account queries, and safe management actions.
- [`operations/DEPLOY.md`](operations/DEPLOY.md) — production deployment runbook
  (Vercel + Neon): runtime constraints, env vars, migrations, gotchas.
- [`operations/SEO_LAUNCH_CHECKLIST.md`](operations/SEO_LAUNCH_CHECKLIST.md) —
  what SEO is wired in code (metadata, sitemap, robots, OG image, JSON-LD,
  noindex) and the manual Search Console / sharing steps to finish at launch.
- [`operations/ai-discoverability.md`](operations/ai-discoverability.md) — the
  AI-agent "agent-readable" layer (`/llms.txt`, `/llms-full.txt`,
  `/ai-discovery.json`): what they are, how to keep them in sync with code, and
  what must never be invented.
- [`strategy/ROADMAP.md`](strategy/ROADMAP.md) — what shipped and what's deferred.
- [`strategy/MARKETING_PLAN.md`](strategy/MARKETING_PLAN.md) — positioning,
  messaging, channels, launch, and a 30/60/90 plan for Cookd under Eastbase Studio.

## Archived docs

None yet. When a plan, audit, or revamp spec is completed/superseded, **move** it
(don't delete) into the matching `archive/` subfolder and mark its status
`historical` or `superseded`.

## Maintenance rules

- **One current source-of-truth doc per feature**, kept in `features/`.
- **Trust code over docs.** On conflict, fix the doc to match code and note it.
- **Every doc states its status** in the first lines: `current`, `planned`,
  `shipped`, `historical`, or `superseded`.
- **Update docs** when you change architecture, routes/APIs, env vars, DB schema,
  auth/security behavior, or user-visible feature behavior. Skip doc updates for
  incidental refactors already obvious from code.
- **Archive, never delete.** Completed plans and stale reviews move to
  `archive/`; they remain valid historical records (old links inside them are
  acceptable as history).
