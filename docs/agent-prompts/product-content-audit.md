# Prompt — Product Content Audit

Use when copy needs a truth-and-voice pass (after feature changes, before
launch, or on a cadence). Best model: Sonnet-tier or better.
Copy everything below the line.

---

You are working in the Cookd repository. Cookd is a private work-memory tool
("you cook at work — keep the receipts"): capture wins/goals/learning, get
review drafts / promotion packets / resume bullets grounded only in your own
data. Your task: a **product content audit** — verify every piece of
user-facing copy is true, current, and in the Cookd voice, and fix what isn't.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/product-content-audit.md` (your method),
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §3 + §4 + §10.

**Steps:** audit in the playbook's order — landing sections against the
four-beat story, `/example` realism, pricing surfaces against
`src/lib/billing/plans.ts`, FAQs (visible text **and** JSON-LD), app UI copy
(empty states, upgrade prompts, errors), legal/trust pages (flag, don't
resolve, legal-judgment items), SEO metadata in `src/lib/seo.ts` + per-page
metadata, and the AI-agent files (`public/llms.txt`, `llms-full.txt`,
`ai-discovery.json`). Fix drift and voice violations directly.

**Scope boundaries:** copy and its structured mirrors (JSON-LD, OG text, llms
files) only. No layout/design changes, no pricing-value changes (report if
prices seem wrong — `plans.ts` is the truth), no new pages.

**Quality bar:** Cookd-specific language (wins, kept, evidence, review-ready);
zero unsupported claims (no user counts, testimonials, guarantees, "trusted
by"); AI described as grounded drafting, never guaranteed outcomes; name
(Cookd), operator (Eastbase Studio), support (support@eastbase.studio), domain
(www.cookd.work) exact everywhere; every changed fact changed in all its
mirrors in the same commit.

**Safety:** no production; no pushes; don't print `.env`.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`; view changed pages at
375px + desktop, light + dark.

**Git:** one commit: `fix(content): product content audit — truth + voice pass`
(split if changes are large and separable).

**Report:** per surface — clean / fixed (before→after for key lines) / flagged
for Daniel; every claim removed and why; any code-vs-copy conflicts found.
