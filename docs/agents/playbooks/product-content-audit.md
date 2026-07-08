# Playbook — Product Content Audit

Status: **current** · For: reviewing and updating Cookd's copy — marketing
pages, app UI text, FAQ, pricing, trust surfaces, SEO metadata.

## 1. Read first

[`../../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../../strategy/LAUNCH_MARKETING_PLAN_2026.md)
§3 (Positioning), §4 (Messaging), §10 (Copy Bank) — the approved language.
Then the copy sources in code: `src/lib/seo.ts`, `src/app/(marketing)/*`,
`src/lib/constants.ts` (domain vocabulary), `public/llms*.txt`,
`public/ai-discovery.json`.

## 2. The voice

Private, kept, evidence, honest. "You cook at work. Keep the receipts." /
"A year, kept." Cookd never promises promotions or raises — it promises you'll
**walk in with evidence**. AI copy always carries the grounding qualifier
(drafts from *your* wins; never invented). Anti-planner framing: for people who
come back after a week or three, not a streak-guilt daily tool.

## 3. Audit surfaces, in order

1. **Hero + landing sections** (`(marketing)/page.tsx`) — does each section
   earn its place against the four-beat story (forgotten work → quick capture →
   grounded artifacts → private)?
2. **`/example`** — the sample output must look achievable, not inflated.
3. **`/pricing` + landing pricing section** — plan facts only from
   `src/lib/billing/plans.ts`; the Free cap (10 AI generations/month) and
   $9.99/$99 must never be hand-typed elsewhere.
4. **FAQ** (landing + pricing) — answers match current behavior (billing
   env-flagged, AI fallback, data privacy). FAQ JSON-LD must match visible text.
5. **App UI copy** — empty states, nudges, upgrade prompts, error messages:
   same voice, no dead-end "No data" strings.
6. **Trust/legal** — `/terms`, `/privacy`, `/refund-policy` reflect the real
   stack (Gemini, Neon, Vercel, Resend, Lemon Squeezy, PostHog/Sentry); flag —
   don't resolve — anything needing legal judgment.
7. **SEO metadata** — titles/descriptions in `seo.ts` + per-page metadata read
   well standalone and match on-page copy.
8. **AI-agent layer** — `llms.txt`, `llms-full.txt`, `ai-discovery.json`
   mirror the same facts (features, pricing, URLs, do-not-claim list).

## 4. Hard rules

- **Never invent traction** — no user counts, revenue, testimonials, logos,
  ratings, "trusted by".
- **No overclaiming AI** — "drafts", "helps", "grounded in your wins"; never
  "writes your review for you" or guaranteed outcomes.
- Product name **Cookd**, operator **Eastbase Studio**, support
  **support@eastbase.studio**, domain **www.cookd.work** — exact and consistent.
- Changed facts must be changed **everywhere they appear** (page + JSON-LD +
  OG + llms files) in the same commit.

## 5. Verify & hand off

`pnpm typecheck && pnpm lint && pnpm build`; view changed pages at 375px and
desktop. Report per surface: kept / updated (with before→after for key lines) /
flagged for human. List any claim you removed and why.
