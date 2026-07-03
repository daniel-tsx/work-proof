# Prompt — Landing Design Directions

Use when exploring a new landing direction for Cookd (the current one is
"A Year, Kept", shipped 2026-07-02 — only run this when Daniel wants to
explore beyond it). Best model: Fable-tier (high design judgment).
Copy everything below the line.

---

You are working in the Cookd repository. Cookd (`www.cookd.work`) is a private
work-memory tool: capture wins/goals/learning in seconds, and AI — grounded
only in the user's own data — turns them into review drafts, promotion packets,
and resume bullets. Voice: "you cook at work, keep the receipts"; editorial,
honest, anti-hype. Your task: create **3–5 distinct landing-page design
directions** as isolated prototypes, then a written comparison so Daniel can
pick one.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/landing-redesign.md`,
`docs/features/DESIGN_SYSTEM.md`,
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §3–4,
`docs/archive/ui/FABLE_LANDING_DIRECTIONS.md` (the previous exploration — do
not repeat its five concepts), and the current `src/app/(marketing)/page.tsx`.
If you are Claude Code, apply the `eastbase-premium-ui` skill.

**Steps:**
1. Build each direction as a full, isolated page under
   `src/app/(marketing)/design-directions/<slug>/page.tsx` — production
   landing untouched.
2. Each direction must be a **structurally different concept** (different
   spine/set-piece/narrative), not a palette swap; must use the Cookd tokens
   ("Editorial Archive": warm paper, evergreen, sparse brass, Fraunces +
   ledger mono); must use real positioning copy (§4 messaging); and must
   include one bespoke set-piece (hand-built, not a stock pattern).
3. Write `docs/agents/design-directions-<date>.md`: per direction — concept,
   section rhythm, hero copy, motion plan, risks; plus a self-review against
   the design-system gates and a recommendation.
4. Add a temporary index page linking the prototypes for easy browsing.

**Scope boundaries:** prototypes + the write-up only. Don't touch
`(marketing)/page.tsx`, SEO files, or app routes. Prototypes are `noindex`
(they inherit nothing — add `robots: { index: false }` metadata to each).

**Quality bar:** every direction communicates, above the fold, what Cookd is
and who it's for; no gradient backgrounds; no invented traction/testimonials;
reduced-motion degrades gracefully; responsive at 375px.

**Safety:** no pushes; no production; no new heavy dependencies (GSAP is
already in).

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`; view each prototype
mobile + desktop, light + dark.

**Git:** one commit: `feat(marketing): add landing design-direction prototypes`.

**Report:** the directions doc path, one-paragraph pitch per direction, your
ranked recommendation with reasoning, and screenshots if available. End by
asking Daniel to pick; do not implement the redesign in this task.
