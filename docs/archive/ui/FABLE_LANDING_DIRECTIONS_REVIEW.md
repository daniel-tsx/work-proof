# Fable Landing Directions — Quality Review

Status: **historical** · Reviewed: **2026-07-02** · Reviewer: Claude Fable 5
(self-review of the five prototypes against the brief and the
`eastbase-premium-ui` gates). **"A Year, Kept" was chosen and shipped
2026-07-02; the prototype routes are gone.**

Companion to [`FABLE_LANDING_DIRECTIONS.md`](FABLE_LANDING_DIRECTIONS.md).

## Gate results (all five prototypes)

- **Communicates the product** — every direction states "private work memory →
  career evidence" above the fold and shows a concrete output artifact within
  two screens. Weakest: A Year, Kept (outcome arrives late by design).
- **Visually distinct from each other** — yes, structurally: document column
  (01), typographic acts (02), dossier chrome (03), timeline spine (04),
  spec-sheet tables (05). No direction is a palette swap of another.
- **Premium** — shared signature (Fraunces, brass hairlines, grain, archive
  shadows) applied through five different structures; no gradient backgrounds,
  no stock-template furniture, no fake logos or invented traction.
- **Realistic to implement fully** — all five are plain RSC pages + existing
  `Reveal`/`Counter` primitives + small scoped CSS keyframes. No new
  dependencies. Case File is the most work in a full pass (bespoke artifacts on
  every section); Plain Proof is the least.
- **Copy specific to the product** — all copy is derived from the README,
  marketing plan, and billing constants (`FREE_AI_MONTHLY_LIMIT`,
  `PRO_PRICING`); example wins reuse the established preview vocabulary (p95
  −38%, activation 41% → 52%) and every prototype footer marks examples as
  illustrative.
- **Mobile** — verified at 375px: zero horizontal overflow on all five + index;
  the one wide table (Plain Proof pricing) scrolls deliberately inside its own
  container. Chapter/spine and split-hero layouts stack single-column.
- **Motion lightweight + reduced-motion** — GSAP primitives already honor
  reduced motion; all scoped keyframes are wrapped in
  `prefers-reduced-motion: no-preference` and every animated element renders
  complete in its final state without animation. Heaviest motion: Case File
  (ring sweep + stamp); lightest: Plain Proof (a caret and one highlight pass).
- **Fast comprehension** — 01/02/03/05 land the category in the first screen;
  04 lands the *feeling* first and the category a beat later (accepted
  trade-off of that direction).
- **Trust & conversion** — every direction carries the honest-AI + privacy
  story and the real Free/Pro terms; 03 and 05 argue trust hardest.

## Verdicts

- **Best overall:** 03 · The Case File — outcome above the fold, domain-true
  metaphor, most screenshot-able artifact, absorbs the best sections of the
  others.
- **Safest:** 02 · Review Week — a conventional conversion skeleton underneath
  a strong narrative; hardest to get wrong in a full build.
- **Most visually distinctive:** 01 · The Open Ledger — a landing page typeset
  as a document; nothing template-shaped anywhere on it.
- **Fastest to implement fully:** 05 · Plain Proof — tables and type, minimal
  bespoke artwork, near-zero motion.
- **Highest-conversion (hypothesis):** 03 · The Case File, with 02 close
  behind for cold traffic; only real traffic can settle it.
- **My pick:** 03 · The Case File, grafting in 05's will/won't contract as the
  "rules of evidence" section and 02's hook as the problem framing.

## Known limitations / honest notes

- Screenshots could not be captured in this session (the preview harness
  renderer wasn't painting frames — animations froze at t=0 and screenshot
  calls timed out). Verification was done via DOM/a11y snapshots, computed
  styles, overflow measurements at 1280px/375px, dark-token checks, and FAQ
  interaction tests. **Eyeball each prototype in a real browser before
  choosing** — that's the point of the index page.
- Delayed entrance animations (Case File stamp/ring, like the production
  seal's write-in) show their start state if a renderer freezes mid-load; this
  matches the existing house pattern and is invisible in real browsers, but
  worth knowing.
- The prototypes intentionally duplicate small preview artifacts (draft cards)
  rather than importing production marketing components, so each direction can
  restyle them freely. A full redesign pass should consolidate to shared
  components.
- Readiness/coverage numbers in Case File (82%, exhibit counts) are
  illustrative; the full build should render them from a clearly-labeled demo
  dataset the same way `/example` does.
- Year, Kept's scroll-linked spine uses `animation-timeline: scroll()` behind
  `@supports` — it simply doesn't draw in browsers without support (static
  spine remains), which is the intended graceful degradation.

## Next redesign pass (after a direction is chosen)

1. Rebuild `src/app/(marketing)/page.tsx` on the chosen direction, promoting
   its bespoke artifacts (e.g. readiness ring, exhibit tabs) into
   `src/components/marketing/` with shared primitives.
2. Extend the direction's system to `/pricing`, `/example`, auth screens, and
   the OG image so the signature is coherent end-to-end.
3. Port the chosen direction's voice into the metadata/SEO strings and the
   FAQ JSON-LD (kept intact on production during this exploration).
4. Delete `/design-directions/*` and move both design docs to
   `docs/archive/` once the redesign ships.
