# Playbook — Landing Redesign / Polish

Status: **current** · For: redesigning or polishing Cookd's public marketing
pages (`/`, `/example`, `/pricing`).

The current landing is the **"A Year, Kept"** direction (shipped 2026-07-02): a
scroll-driven working year threaded by an evergreen spine, with capture moments
in the months and the review-draft payoff in December. Don't discard it
casually — polish extends it; a full redesign needs Daniel's sign-off on a new
direction first.

## 1. Read first

1. [`../../features/DESIGN_SYSTEM.md`](../../features/DESIGN_SYSTEM.md) — the
   "Editorial Archive" signature, tokens, utilities, motion primitives.
2. [`../../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../../strategy/LAUNCH_MARKETING_PLAN_2026.md)
   §3 (Positioning) + §4 (Messaging) — the approved message hierarchy and copy bank.
3. The live code: `src/app/(marketing)/page.tsx`,
   `src/components/marketing/*` (esp. `timeline.tsx`, `site-footer.tsx`),
   `src/components/motion/*`.
4. [`../../operations/SEO_LAUNCH_CHECKLIST.md`](../../operations/SEO_LAUNCH_CHECKLIST.md)
   — what SEO is wired into these pages (JSON-LD, FAQ, canonicals) and must survive.
5. History for taste calibration:
   [`../../archive/ui/FABLE_LANDING_DIRECTIONS.md`](../../archive/ui/FABLE_LANDING_DIRECTIONS.md)
   — the five directions considered and why "A Year, Kept" won.
6. Claude Code sessions: apply the `eastbase-premium-ui` skill (required).

## 2. Understand positioning before touching pixels

Cookd is a **private work-memory** product: "you cook at work — keep the
receipts." The landing must communicate, in order: (1) work gets forgotten and
reviews punish that; (2) capture the messy version in seconds, whenever you
come back; (3) AI turns *your own* wins into review-ready artifacts, never
invented; (4) private by default. If a proposed section doesn't serve one of
those four, cut it.

## 3. Creating new design directions (full redesign only)

- Build 3–5 directions as **isolated prototypes** under `/design-directions/*`
  route(s) — never touch the production page while exploring (this is how the
  2026-07 pass worked; see the archived directions doc).
- Each direction: distinct structural concept (not palette swaps), real Cookd
  copy, the signature tokens (warm paper / evergreen / brass, Fraunces +
  ledger-mono), and at least one bespoke set-piece.
- Write the directions up (concept, hero, section rhythm, motion, risk) and a
  self-review against the design-system gates; get Daniel's pick; only then
  replace `page.tsx`; then delete the prototypes and archive the docs (the
  established pattern).

## 4. Implementing (redesign or polish)

- Compose from existing primitives (`Reveal`, `Counter`, `Spine`,
  `MonthMarker`, `CaptureCard`, ledger utilities) before inventing new ones.
- Copy comes from the messaging doc or reads like it: specific, honest, kept
  ("your year, kept", "nothing invented") — no "supercharge", no fake numbers,
  no invented testimonials/logos. Pricing figures only from
  `src/lib/billing/plans.ts`.
- **Preserve SEO wiring:** metadata + canonical, the JSON-LD blocks
  (`WebSite`/`Organization`/`SoftwareApplication`/`FAQPage`), the FAQ content
  (or update JSON-LD in the same change), heading hierarchy, and the footer's
  legal/support links. If hero copy changes, check `opengraph-image.tsx` and
  `src/lib/seo.ts` descriptions still match, and update
  `public/llms*.txt` / `ai-discovery.json` if the pitch changed.
- **No gradient page backgrounds. No off-token colors. No stock section
  patterns** (logo walls, three-generic-cards, fake dashboards).

## 5. Verify

- `pnpm typecheck && pnpm lint && pnpm build` (build matters — RSC/metadata).
- In the browser: mobile (375px), tablet, desktop; light + dark; keyboard
  navigation; `prefers-reduced-motion` (spine/reveals must degrade to static).
- Confirm `/` and `/example` still emit indexable metadata and valid JSON-LD
  (paste into Google's Rich Results test if in doubt).
- Screenshot the result for the summary.

## 6. Hand off

Report: what changed and why, positioning decisions made, SEO surfaces touched,
verification results, and any doc updates (DESIGN_SYSTEM signature additions,
llms files). One commit per task. Never push unless asked.
