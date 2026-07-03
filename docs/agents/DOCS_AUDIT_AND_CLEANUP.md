# Docs Audit & Cleanup

Status: **current** · Audited: **2026-07-03** · Auditor: Claude Fable 5
(project-agent-system pass)

A full audit of every doc in this repo as of 2026-07-03, the classification each
one received, and the cleanup actions taken. Re-run this audit (see
[`../agent-prompts/project-context-refresh.md`](../agent-prompts/project-context-refresh.md))
after any major product change.

## Verdict up front

Cookd's docs were already in unusually good shape — a real onboarding doc
(`AGENT_START_HERE.md`), one source-of-truth doc per feature, status lines on
every doc, and an archive convention. This audit found **no misleading or
useless docs to delete**. The issues were narrow: one superseded marketing plan
sitting next to its replacement, a docs index that had drifted behind reality,
and a handful of references to the removed 3D hero seal.

## Classification

### Keep as source of truth (no changes needed)

| Doc | Why it stays |
| --- | --- |
| [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md) | The onboarding + current-truth doc. Verified accurate against code 2026-07-03 (stack table, env table, route list). Minor fix applied (see below). |
| [`../features/ARCHITECTURE.md`](../features/ARCHITECTURE.md) | Accurate layer map, routing, data-access rules, AI layer. Matches `src/` exactly. |
| [`../features/AI.md`](../features/AI.md) | Accurate flow table (all 9 flows present in `src/lib/ai/`), grounding rules, model tiers. |
| [`../features/BILLING.md`](../features/BILLING.md) | Accurate Free/Pro split, webhook security, gating points. Verified `usage.ts` records Pro usage as described. |
| [`../features/DESIGN_SYSTEM.md`](../features/DESIGN_SYSTEM.md) | Accurate "Editorial Archive" signature, tokens, utilities, chart inventory; already records the 3D-hero removal. |
| [`../features/OBSERVABILITY.md`](../features/OBSERVABILITY.md) | Accurate three-layer split, privacy posture, event taxonomy, file map. |
| [`../features/ADMIN.md`](../features/ADMIN.md) | Accurate `ADMIN_EMAIL` gating, routes, non-owner-scoped query isolation, safe actions. |
| [`../operations/DEPLOY.md`](../operations/DEPLOY.md) | Accurate Vercel + Neon runbook, verified against the live cookd.work deploy 2026-06-22. |
| [`../operations/SEO_LAUNCH_CHECKLIST.md`](../operations/SEO_LAUNCH_CHECKLIST.md) | Accurate in-code SEO inventory + manual launch steps. Links updated (see below). |
| [`../operations/ai-discoverability.md`](../operations/ai-discoverability.md) | Accurate `/llms.txt` / `/llms-full.txt` / `/ai-discovery.json` layer + sync rules. |
| [`../strategy/ROADMAP.md`](../strategy/ROADMAP.md) | Accurate shipped/deferred record through the work-memory expansion (migration `0007`). |
| [`../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../strategy/LAUNCH_MARKETING_PLAN_2026.md) | **The** marketing plan (2026-06-22; explicitly replaces the prior plan). Now the only current marketing doc. |
| [`../architecture/api-review-upstash.md`](../architecture/api-review-upstash.md) | Accurate API inventory + rate-limit/cache decisions; matches `src/proxy.ts`, `rate-limit.ts`, `cache.ts`. |
| [`../architecture/cloudflare-review.md`](../architecture/cloudflare-review.md) | Accurate adopt/avoid decision record (DNS-only now; R2/Turnstile conditional). Referenced by `DEPLOY.md`. |
| [`../architecture/logo-brand-notes.md`](../architecture/logo-brand-notes.md) | The brand-mark rationale + asset map. One stale "3D hero" mention fixed (see below). |

### Update and keep (changes applied 2026-07-03)

| Doc | What was wrong | Fix applied |
| --- | --- | --- |
| [`../README.md`](../README.md) (docs index) | Drifted behind reality: said `strategy/` held only `ROADMAP.md` + `MARKETING_PLAN.md`, said the archive was empty, and didn't list the three Markdown docs in `architecture/` or `LAUNCH_MARKETING_PLAN_2026.md`. | Rewritten to match the actual tree, including the new `agents/`, `agent-prompts/`, and `skills/` sections. |
| [`../AGENT_START_HERE.md`](../AGENT_START_HERE.md) | "Doc status guide" claimed `strategy/` and `archive/` were empty. | Section corrected; pointer to the agent-system docs added. |
| [`../operations/SEO_LAUNCH_CHECKLIST.md`](../operations/SEO_LAUNCH_CHECKLIST.md) | Companion links + §-references pointed at the superseded `MARKETING_PLAN.md`. | All four references retargeted to `LAUNCH_MARKETING_PLAN_2026.md` with corrected section numbers (§12 Analytics, §7 Assets, §9/§10 Channels/Copy). |
| [`../architecture/logo-brand-notes.md`](../architecture/logo-brand-notes.md) | Listed the removed 3D hero among surfaces kept coherent by the mark. | Mention removed (the doc's own §"removed" note already covered the history). |
| HTML architecture reference (`../architecture/*.html`) | Four pages still described the flag-gated 3D hero seal / `HERO_3D_ENABLED` / R3F, removed 2026-07-02: `environment.html`, `index.html`, `system-overview.html`, `system-diagram.html` (×2). | Each spot corrected to GSAP-only motion with a removal note. `frontend-architecture.html` was already correct. |

### Merge into another doc

None. Each remaining doc has a distinct job; no content duplication found after
the marketing-plan archive below.

### Archive (moved, kept for history)

| Doc | Moved to | Why |
| --- | --- | --- |
| `strategy/MARKETING_PLAN.md` (2026-06-21) | [`../archive/strategy/MARKETING_PLAN_2026-06-21.md`](../archive/strategy/MARKETING_PLAN_2026-06-21.md) | Superseded one day later by `LAUNCH_MARKETING_PLAN_2026.md`, which states "This replaces prior marketing-plan content" — yet both were marked `current`. The old plan also carried now-stale claims ("no privacy policy in the repo", "local sign-in 500s" as an open launch blocker). Status flipped to `superseded` with a do-not-act note. |

Already correctly archived before this audit (no action needed):

- [`../archive/ui/FABLE_LANDING_DIRECTIONS.md`](../archive/ui/FABLE_LANDING_DIRECTIONS.md) — the five landing directions; `historical`, decision recorded.
- [`../archive/ui/FABLE_LANDING_DIRECTIONS_REVIEW.md`](../archive/ui/FABLE_LANDING_DIRECTIONS_REVIEW.md) — the self-review of those directions; `historical`.

### Delete

None. Nothing was clearly useless or misleading enough to destroy; the one
superseded doc was archived with a note instead (per project rules: archive,
never delete).

### Unknown / needs human review

| Item | Question for Daniel |
| --- | --- |
| Stale git branches | All local/remote feature branches (`feat/admin-dashboard`, `feat/observability-posthog-sentry`, `feat/migrate-ai-to-gemini`, `feat/upstash-rate-limiting`, `feat/work-memory-capture-goals-learning`, `docs/cloudflare-review`, `fix/button-native-link-a11y`) are **merged into main** and can be deleted. `fix/meter-pro-ai-usage` is unmerged but its behavior (recording Pro AI usage) already exists on main via another commit — confirm and delete. Branch deletion is left to a human. |
| HTML architecture reference (`architecture/*.html`, 17 files) | A rich, dated snapshot. The 3D-hero drift was fixed, but a full line-by-line re-verification of all 17 pages wasn't performed. Treat it as a **reference, not truth** — the Markdown feature docs + code win on conflict. Consider a periodic refresh or retiring it if it drifts again. |
| Legal pages (`/terms`, `/privacy`, `/refund-policy`) | Practical templates with founder TODOs inline; flagged in code comments as needing human/legal review before leaning on them publicly. Not a docs issue — a launch item. |

## Consistency sweep results (2026-07-03)

- **Product name:** "Cookd" everywhere. The repo/package name `work-proof` and
  the `.wp-*` / `.prose-workproof` CSS prefixes are legacy internals, not
  user-facing — intentionally left alone.
- **Support email:** `support@eastbase.studio` — consistent across footer, legal
  pages, `llms.txt`, `llms-full.txt`, `ai-discovery.json`.
- **Operator:** "Eastbase Studio" (`https://eastbase.studio`) — consistent.
- **Domain:** `https://www.cookd.work` — consistent (code default in
  `src/lib/seo.ts`, overridable via `NEXT_PUBLIC_SITE_URL`).
- **AI provider:** Gemini via Vercel AI SDK — docs consistent; no stale
  Anthropic/OpenAI assumptions found (the system-diagram explicitly lists them
  as "Not used").
- **Traction claims:** none found — docs and marketing consistently say MVP /
  pre-launch, no invented users/revenue/testimonials. Keep it that way.

## Maintenance rule

When you ship a change that makes any doc above stale, fix that doc in the same
change (see the update triggers in [`../README.md`](../README.md)). When a doc
is replaced, move it to `docs/archive/` with a `superseded` status line and a
pointer to its replacement — exactly what was done to the 2026-06-21 marketing
plan.
