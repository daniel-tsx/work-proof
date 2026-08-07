# AGENTS.md — Cookd

Status: **current** · Last verified: **2026-07-03**

The operating guide for any coding agent (Claude Code, Fable, Opus, Sonnet,
Codex, Cursor, …) working in this repository. Behavioral guidelines for Claude
Code live in [`CLAUDE.md`](CLAUDE.md); this file is the **project-specific**
layer: what Cookd is, what to read per task, what "good" means here, and where
the hard boundaries are.

## 1. Project identity

**Cookd** (`https://www.cookd.work`) is a private **work-memory** tool: capture
work wins, goals, and learning before they're forgotten, and turn them into
career evidence — brag docs, performance-review drafts, promotion packets,
resume bullets, manager updates. Built for knowledge workers with formal
reviews (beachhead: software engineers and tech ICs). It is **not** a daily
planner — the voice is "come back after a week or three; your year is kept."

- Operated by **Eastbase Studio** (`https://eastbase.studio`,
  support `support@eastbase.studio`). Repo folder/package name `work-proof` is
  the legacy internal name; the product is Cookd everywhere user-facing.
- **Stage:** MVP, deployed to `www.cookd.work` on Vercel + Neon,
  pre-public-launch, **zero public traction** — never invent users, revenue,
  testimonials, or logos.
- **Money:** optional Free/Pro via Lemon Squeezy ($9.99/mo · $99/yr), entirely
  env-flagged. **AI:** Google Gemini via the Vercel AI SDK, grounded only in
  the user's own data, deterministic fallback with no key.
- Full orientation: [`docs/agents/REPO_KNOWLEDGE_MAP.md`](docs/agents/REPO_KNOWLEDGE_MAP.md).
  Current stack/env truth: [`docs/AGENT_START_HERE.md`](docs/AGENT_START_HERE.md).

## 2. Operating principles

1. **Inspect before editing.** `git status` first; never revert or overwrite
   work you didn't make. Read the docs mapped to your task (§3) before code.
2. **Trust code over docs.** On conflict, follow the code, fix the doc, and say
   so in your summary.
3. **Surgical changes.** Every changed line traces to the request. Match
   existing patterns (owner-scoped queries, Zod validators, base-ui `render`
   props, design tokens). Don't refactor or restyle adjacent code.
4. **Preserve the product's voice.** No generic SaaS output — copy, UI, and
   docs follow the "Editorial Archive" signature and the year-kept voice, not a
   template. Claude Code sessions must apply the `eastbase-premium-ui` skill
   for any UI work; other agents read
   [`docs/features/DESIGN_SYSTEM.md`](docs/features/DESIGN_SYSTEM.md) and match it.
5. **No unsupported claims**, anywhere — marketing, UI, docs, llms files.
6. **Never touch production** (data, live billing, real payments, domain/DNS,
   production env vars) without explicit instruction in the current session.
7. **Never expose secrets.** `.env` points at real services — don't print or
   commit its values.
8. **Verify before done:** `pnpm typecheck` + `pnpm lint`, plus `pnpm build`
   for route/RSC/metadata changes. Run the focused `pnpm test:ai` and
   `pnpm test:security` scripts when their surfaces change; there is no broad
   end-to-end product suite.
9. **Commit per task** with a conventional message when the task calls for it;
   **never push** unless explicitly instructed.
10. **Update docs with behavior.** Architecture, routes, env vars, schema,
    auth/billing/security, or user-visible changes → update the matching doc
    (and `docs/AGENT_START_HERE.md`'s tables) in the same change.
11. **Windows shell:** prefer `cmd.exe` syntax (`&&`, `set FOO=bar`), not
    PowerShell. Package manager is **pnpm**.

## 3. Required reading by task type

| Task | Read first (in order) |
| --- | --- |
| Any task | [`docs/AGENT_START_HERE.md`](docs/AGENT_START_HERE.md) + this file |
| Landing / marketing page work | [`docs/features/DESIGN_SYSTEM.md`](docs/features/DESIGN_SYSTEM.md) · [`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md`](docs/strategy/LAUNCH_MARKETING_PLAN_2026.md) §3–4 (positioning/messaging) · current `src/app/(marketing)/page.tsx` · [playbook](docs/agents/playbooks/landing-redesign.md) |
| App/dashboard UI or states | [`docs/features/DESIGN_SYSTEM.md`](docs/features/DESIGN_SYSTEM.md) · [`docs/features/ARCHITECTURE.md`](docs/features/ARCHITECTURE.md) · the feature's components |
| Feature work (data + UI) | [`docs/features/ARCHITECTURE.md`](docs/features/ARCHITECTURE.md) · `src/db/schema/*` · the relevant `docs/features/*` doc |
| AI flows | [`docs/features/AI.md`](docs/features/AI.md) · `src/lib/ai/provider.ts` · [`docs/features/BILLING.md`](docs/features/BILLING.md) (credit gating) |
| Billing / pricing | [`docs/features/BILLING.md`](docs/features/BILLING.md) · `src/lib/billing/plans.ts` · [`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md`](docs/strategy/LAUNCH_MARKETING_PLAN_2026.md) §11 |
| Security / access review | [`docs/operations/SECURITY_ABUSE_PROTECTION.md`](docs/operations/SECURITY_ABUSE_PROTECTION.md) · [`docs/agents/playbooks/security-and-access-review.md`](docs/agents/playbooks/security-and-access-review.md) · [`docs/features/ADMIN.md`](docs/features/ADMIN.md) |
| Content / copy update | [`docs/agents/playbooks/product-content-audit.md`](docs/agents/playbooks/product-content-audit.md) · [`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md`](docs/strategy/LAUNCH_MARKETING_PLAN_2026.md) §4 + §10 |
| SEO / AI discoverability | [`docs/operations/SEO_LAUNCH_CHECKLIST.md`](docs/operations/SEO_LAUNCH_CHECKLIST.md) · [`docs/operations/ai-discoverability.md`](docs/operations/ai-discoverability.md) |
| Launch polish / readiness | [`docs/agents/playbooks/final-launch-polish.md`](docs/agents/playbooks/final-launch-polish.md) · [`docs/operations/DEPLOY.md`](docs/operations/DEPLOY.md) |
| Blog / long-form marketing | [`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md`](docs/strategy/LAUNCH_MARKETING_PLAN_2026.md) §9–10 (Claude Code: `eastbase-blog-post` skill) |
| Architecture doc updates | [`docs/agents/playbooks/architecture-update.md`](docs/agents/playbooks/architecture-update.md) |

Playbooks (step-by-step methods): [`docs/agents/playbooks/`](docs/agents/playbooks/).
Copy-paste task prompts: [`docs/agent-prompts/`](docs/agent-prompts/README.md).

## 4. Quality standards

Full bar with pass/fail examples:
[`docs/agents/PROJECT_QUALITY_BAR.md`](docs/agents/PROJECT_QUALITY_BAR.md). The short version:

- **Copy is Cookd-specific** (wins, kept, evidence, review-ready) — never
  "Supercharge your productivity".
- **UI carries the signature:** warm paper + evergreen + sparse brass, Fraunces
  display + ledger-mono labels, bespoke SVG charts, designed
  empty/loading/error states (`ArchiveState`, `Skeleton`, `SealLoader`). No
  gradient backgrounds, no off-token colors.
- **Every new query/action is owner-scoped** (`userId` filter; mutations match
  `(id, userId)`); entitlement checks precede AI credit consumption.
- **AI output is grounded** — no invented metrics, ever; every flow keeps a
  deterministic fallback and returns a `source` tag.
- **Responsive + accessible + reduced-motion-aware**, verified in the browser.
- **Honest reporting:** separate "verified" from "assumed"; name any doc/code
  drift you found.

## 5. Safety & commercial guardrails

**Human-only (flag, never attempt):** domain/DNS, production env vars, live
Lemon Squeezy store/webhook config, real payments/refunds, Resend sender
verification, Google OAuth console, legal sign-off, publishing/announcing.

**Explicit-instruction-only:** production DB access or migrations, `db:seed`
anywhere non-local, changing prices/limits in `plans.ts`, changing auth config,
pushing to any remote.

**Security work is defensive** — access-control review, ownership validation,
webhook integrity, rate-limit review, negative-path authorization tests. No
offensive framing, no destructive testing. Billing work is **test mode only**.

**Data sensitivity:** this product stores private career data. Keep the privacy
posture (no session replay, id+email identify only, `sendDefaultPii: false`);
never widen data collection casually.

## 6. Commands

```bash
pnpm install     pnpm dev          # setup + run (http://localhost:3000)
pnpm typecheck   pnpm lint         # required before ending any task (typecheck = TypeScript 7)
pnpm typecheck:ts6                 # temporary TS 6 cross-check, see docs/operations/TYPESCRIPT.md
pnpm test:ai     pnpm test:security # focused AI + abuse/security regressions
pnpm test:email  pnpm email:preview # email template tests + local previews
pnpm build                         # required for route/RSC/metadata changes
pnpm db:generate | db:migrate | db:push | db:studio | db:seed   # Drizzle
```

No broad integration/E2E suite exists. Seed login: `demo@cookd.work` / `cookd-demo`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
