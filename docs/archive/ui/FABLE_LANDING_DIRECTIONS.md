# Cookd — Fable Landing Design Directions

Status: **historical** · Created: **2026-07-02** · Author: Claude Fable 5 (design pass)
· Decision: **"A Year, Kept" (Direction 4) chosen and shipped 2026-07-02**; the
`/design-directions/*` prototype routes referenced below were removed after the
redesign landed.

Five landing-page design directions for Cookd, each built as an isolated,
full-page prototype under `/design-directions/*`. **None of them touch the
production landing page** (`src/app/(marketing)/page.tsx`). After a direction is
chosen, a full redesign pass replaces the production page and this doc moves to
`docs/archive/`.

## Ground rules all five share

These come from the Eastbase method + Cookd's signature and are **not** what
differentiates the directions:

- **Same signature, five structures.** All directions keep the "Editorial
  Archive" identity — warm paper / evergreen / brass tokens, Fraunces display,
  Geist Sans body, Geist Mono ledger labels, grain + letterpress + hairline
  atmosphere, the kept-ledger seal. Differentiation is in **positioning angle,
  metaphor, layout system, narrative, and motion** — never a palette swap.
- **No gradient backgrounds. No fake logos. No invented metrics** presented as
  traction. Example numbers are clearly product-preview content.
- **Lightweight motion only** — existing GSAP `Reveal`/`Counter` primitives plus
  small scoped CSS keyframes per prototype; everything honors
  `prefers-reduced-motion` and renders complete without JS.
- **No new dependencies.** Prototypes reuse existing UI primitives and tokens.
- Routes are `noindex` (prototype layout metadata) and absent from the sitemap.

## Product facts the copy is built on

- Private, single-user work memory: **wins, goals, learning** → career evidence
  (review drafts, promotion-readiness reports, resume bullets, brag docs).
- Cadence: come back **weekly/biweekly or when something meaningful happens** —
  explicitly *not* a daily planner.
- **Honest AI**: grounded only in your own captured work, asks for missing
  numbers instead of inventing them; every flow has a no-AI deterministic
  fallback. Works with AI fully off.
- **Private by default**: no team sharing, no required integrations; paste from
  Slack/PR/notes; export or delete anytime.
- Pricing truth: Free = unlimited manual capture + 10 AI generations/month;
  Pro = $9.99/mo or $99/yr (unlimited AI capture, work-memory coach, premium
  exports, custom rubrics).
- Beachhead ICP: software engineers / tech ICs with formal review & promo
  cycles (per `docs/strategy/MARKETING_PLAN.md`).

---

## Direction 1 — "The Open Ledger"

**Route:** `/design-directions/open-ledger`

1. **Positioning angle.** The product *is* the artifact. Cookd is a beautifully
   kept ledger of your working life — the page itself behaves like that ledger.
   The story: *your career deserves a permanent, well-kept record, and this is
   what it looks like.*
2. **Target user feeling (first 5s).** Calm ownership and permanence. "This is
   a serious, crafted place where my work would live" — closer to opening a
   good notebook than landing on a SaaS site.
3. **Visual metaphor.** A ruled ledger book / paper trail. Ruled hairlines,
   folio numbers, mono dates in the margin, entries written in as you scroll.
4. **Hero concept.** Centered, typographic, document-like. An oversized
   Fraunces headline ("A ledger for the work you'd otherwise forget"), then —
   instead of app chrome — an actual **ledger sheet**: dated rows (mono date ·
   serif entry · brass category rule) that ink themselves in. Single primary
   CTA ("Open your ledger") set like a signature line. No floating chips, no
   browser frame.
5. **Page structure.** Hero ledger → The problem, as ledger gaps (missing rows)
   → How an entry gets made (capture → structure) → What the ledger becomes
   (review draft artifact) → The three registers (wins / goals / learning) →
   Privacy as a property of a *personal* ledger → Pricing set like a rate card
   → FAQ as marginalia → Closing signature CTA.
6. **Visual system.** One centered reading column (~65ch) with wide margins;
   margin notes on desktop; ruled `border-b` hairlines as the primary
   structural device; folio-style section numerals; almost no cards — surfaces
   are ruled regions of the page. Generous vertical rhythm.
7. **Color & mood.** The existing paper/evergreen/brass at its quietest —
   brass only for the "kept" rules and folio marks. Feels like archival
   stationery.
8. **Animation style.** Ink write-ins: rules draw in (scaleX), entries fade up
   line by line via `Reveal`; one slow brass glint on the hero rule. Nothing
   loops except the glint.
9. **Content style.** Literary but plain; short declarative sentences;
   second-person restrained. Reads like well-edited print, not web copy.
10. **Differentiation.** No SaaS furniture at all — no stat band, no
    three-card grid, no browser-frame screenshot. A landing page typeset like a
    document is rare and screenshots memorably.
11. **Risks.** Undersells the AI utility and interactivity; conversion CTAs are
    quiet; skimmers get atmosphere before proof. Needs excellent copy to carry.
12. **Best fit.** Choose if brand distinctiveness and trust are the top goal
    and you accept a softer, slower sell.

---

## Direction 2 — "Review Week"

**Route:** `/design-directions/review-week`

1. **Positioning angle.** Problem-first, founder-honest narrative. Opens inside
   the moment the product exists for: self-review due Thursday, and you can't
   remember March. Three acts: the scramble → the habit → walking in ready.
2. **Target user feeling (first 5s).** A jolt of recognition ("this is me in
   review week"), resolved into relief by the turn.
3. **Visual metaphor.** The countdown / the night before. Mono timestamps,
   scattered fragments of real work (a Slack line, a PR title, a sticky note)
   that later reappear *structured*.
4. **Hero concept.** Full-bleed typographic statement, no product image: a mono
   eyebrow ("THURSDAY · SELF-REVIEW DUE 9:00 AM"), then a huge two-line serif
   hook — "Quick — what did you ship in March?" — with the answer beneath:
   "Exactly. Cookd remembers, so you don't have to." CTA pair below the hook.
   Scattered faded work-fragments sit behind the type at low opacity.
5. **Page structure.** Act I: The scramble (the fragments, the blank doc, the
   cost — under-leveled, passed over) → Act II: The turn (20-second capture,
   the same fragments snapping into structured wins) → Act III: Review week,
   ready (the finished draft + readiness) → What it costs (pricing as "what a
   missed promotion costs" contrast) → Objections (FAQ, direct voice) → Final
   CTA ("Next review season starts today").
6. **Visual system.** Chaptered full-width sections with big act numerals;
   alternating spare/dense rhythm; fragment cards deliberately misaligned in
   Act I and grid-snapped in Act II/III — the layout itself tells the story.
7. **Color & mood.** Same tokens; Act I leans on muted ink and empty paper,
   the turn introduces evergreen + brass as "kept" signals. Mood shifts from
   stark to warm across the scroll.
8. **Animation style.** Fragments settle (small y/rotate → 0) on scroll;
   structured rows tick in; a due-date line pulses once. All `Reveal`-based +
   one scoped keyframe; static and legible with motion off.
9. **Content style.** Direct, second person, punchy; short lines; honest about
   the stakes without fear-mongering. The most "founder-led" voice of the five.
10. **Differentiation.** It's a story with acts, not a feature page — layout
    mirrors narrative (mess → order), which almost no SaaS landing does.
11. **Risks.** Negative-first openings polarize; drama must stay restrained or
    it cheapens; weaker for visitors who arrive already convinced and just want
    to see the product.
12. **Best fit.** Choose for launch moments (PH/Reddit/X) where the audience is
    cold and the hook must land in one screen.

---

## Direction 3 — "The Case File"

**Route:** `/design-directions/case-file`

1. **Positioning angle.** Outcome-first: Cookd builds your promotion case.
   The generated artifacts (readiness report, review draft, exhibits of
   evidence) are the heroes; capture is just how evidence enters the file.
2. **Target user feeling (first 5s).** Ambition and confidence: "I'd walk into
   my review with *that*."
3. **Visual metaphor.** A dossier / case file: exhibits A–D, a readiness dial,
   a brass "REVIEW-READY" stamp, file-divider tabs between sections.
4. **Hero concept.** Split hero. Left: "Walk in with the case already made" +
   subhead + CTAs. Right: a layered **case-file artifact** — readiness ring
   (hand-built SVG sweeping to 82%), an exhibits list (Exhibit A: production
   fix, p95 −38% …), and a stamped seal. The most product-forward hero of the
   five without using a fake screenshot.
5. **Page structure.** Hero (the case) → How evidence enters the file (capture
   flow) → Exhibit sections A–D (wins / goals / learning / insights, each a
   labeled divider + artifact) → The readiness report (gauge + gap analysis
   against a rubric) → The outputs (review draft, promo packet, resume bullets)
   → Trust (grounded AI + privacy, stated as "rules of evidence") → Pricing →
   FAQ → Final CTA ("Open a file on yourself — the good kind").
6. **Visual system.** Panel chrome with file-tab headers (mono label on a
   hairline tab), ranked/right-aligned evidence tables, big instrument-style
   numerals for readiness; the densest, most "product UI" direction.
7. **Color & mood.** Paper + evergreen with brass doing real work: stamps,
   readiness arc, exhibit letters. Confident, professional, a little theatrical.
8. **Animation style.** The readiness ring sweeps to value on scroll
   (dash-offset keyframe); the stamp presses in once (scale + settle); exhibits
   rise via `Reveal`. Motion = instruments reading, not decoration.
9. **Content style.** Confident, plain-English with a light legal-brief flavor
   ("Exhibit B", "rules of evidence") used sparingly enough to stay friendly.
10. **Differentiation.** The dossier metaphor is domain-true (making a case is
    literally the job-to-be-done) and produces bespoke shapes — stamps, dials,
    exhibit tables — no template has.
11. **Risks.** Metaphor overcommitment reads gimmicky; the artifact-heavy hero
    is the most build-effort of the five; must keep example numbers obviously
    illustrative.
12. **Best fit.** Choose if conversion + "I get what I'm buying" clarity is the
    priority — it shows the outcome hardest.

---

## Direction 4 — "A Year, Kept"

**Route:** `/design-directions/year-kept`

1. **Positioning angle.** The habit and the compounding. Two minutes when
   something ships; a year of proof when it counts. Anti-daily-planner,
   pro-"come back when it matters".
2. **Target user feeling (first 5s).** Relief and warmth: "I could actually
   keep this up — it's not another obligation."
3. **Visual metaphor.** A timeline spine: one evergreen thread running the full
   height of the page, the scroll acting as a working year passing (Jan → Dec),
   entries accruing along it.
4. **Hero concept.** Soft and spacious: eyebrow ("A YEAR OF YOUR WORK, KEPT"),
   serif headline ("Two minutes now. A promotion case later."), the spine
   already visible and starting to draw beneath the CTA — inviting the scroll.
5. **Page structure.** Hero → The year as chapters (Feb: the fix you'd forget ·
   Apr: you mentored someone · Jul: goal check-in · Oct: the learning that
   stuck), each chapter = moment + its 20-second capture → A running "kept"
   counter accruing between chapters → December: review season arrives and the
   record is already full (draft artifact) → The cadence promise (weekly,
   biweekly, whenever — streaks without guilt) → Pricing → FAQ → CTA ("Start
   your year mid-year — the record doesn't care when you begin").
6. **Visual system.** A literal vertical rule (the spine) threading every
   section; month markers in mono; chapter cards alternate sides on desktop,
   single column on mobile; lots of air; smallest section count but longest
   vertical rhythm.
7. **Color & mood.** Warmest of the five: paper dominant, evergreen thread,
   brass reserved for "kept" moments (the counter, December). Gentle, human.
8. **Animation style.** The spine draws with scroll progress (CSS
   `animation-timeline: scroll()` with graceful static fallback); entries tick
   in; the kept-counter counts up via existing `Counter`. Nothing floats.
9. **Content style.** Warm, kind, concrete; speaks to the tired IC, not the
   ambitious ladder-climber; explicitly "no guilt, no streak-shaming."
10. **Differentiation.** A landing page whose scroll *is* the product's time
    axis — structure-as-story again, but gentle where Review Week is urgent.
11. **Risks.** Long-scroll narrative asks patience; weakest above-the-fold
    product proof; risks "pretty but what does it do?" for fast skimmers.
12. **Best fit.** Choose if the brand bet is long-term habit + retention and
    the audience arrives warm (content marketing, word of mouth).

---

## Direction 5 — "Plain Proof"

**Route:** `/design-directions/plain-proof`

1. **Positioning angle.** Trust-first, for the AI-skeptical engineer: the AI
   career tool that refuses to make things up. Leads with the guarantee, the
   mechanism, and the privacy datasheet — the marketing plan's "honest AI"
   angle as the entire page.
2. **Target user feeling (first 5s).** Respect: "Finally — no hype. These
   people know who they're talking to."
3. **Visual metaphor.** An engineering spec sheet / datasheet: numbered
   sections (01 CAPTURE, 02 GROUND RULES…), a will/won't contract table, an
   input→output transformation shown literally.
4. **Hero concept.** Two-column proof: left, a raw mono paste (a believable
   Slack-ish recap with a blinking caret); right, the structured win it becomes
   (fields: situation, action, result, metric — with "metric: *missing — ask,
   don't invent*" highlighted). Headline above: "AI that only says what you
   did." CTA: "Try it on a real note."
5. **Page structure.** Hero transformation → 01 The contract (The AI will /
   The AI won't table) → 02 How grounding works (your data in, nothing else) →
   03 Privacy datasheet (single-user · no required integrations · export/delete
   anytime · works with AI off) → 04 What it produces (outputs, shown as plain
   artifacts) → 05 Pricing (a rate table, no persuasion theater) → 06 FAQ
   (dense, direct) → Final CTA ("Bring one messy note.").
6. **Visual system.** Mono-forward: mono section indices, mono field labels,
   ruled grid lines; serif reserved for the few sentences that matter (the
   guarantee, the closing line) so it lands harder; tables over cards
   everywhere; tightest spacing of the five.
7. **Color & mood.** Most ink-and-paper of the five; evergreen for "yours",
   brass only on the guarantee rule and the "kept" marks. Sober, precise.
8. **Animation style.** Near-none, deliberately: a caret blink, a single
   diff-style highlight sweep across the transformation once on scroll. The
   restraint *is* the brand statement.
9. **Content style.** Dry, exact, engineer-to-engineer; numbers where numbers
   exist; one allowed moment of dry humor. No adjectives doing verbs' work.
10. **Differentiation.** Anti-AI-hype positioning rendered as an anti-AI-hype
    *design* — the opposite of the glowing-gradient AI landing page. Instantly
    legible to the beachhead ICP.
11. **Risks.** Austere; underplays aspiration/emotion; non-engineer visitors
    may bounce; the two-column hero needs careful mobile stacking.
12. **Best fit.** Choose if the go-to-market is engineer-first (HN, Reddit,
    dev Twitter) and trust is the conversion bottleneck.

---

## Comparison

| Direction | Commercial clarity | Visual distinctiveness | Implementation complexity | Fit with product | Fit with Eastbase | Risk | Score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · Open Ledger | Medium — atmosphere before proof | Very high — document, not site | Medium | High (ledger *is* the brand mark) | Very high | Medium (soft sell) | 7.5/10 |
| 2 · Review Week | High — pain named in one screen | High — narrative acts | Medium-high | High (review season is the JTBD) | High | Medium (tone risk) | 8/10 |
| 3 · Case File | **Very high — outcome shown** | High — stamps, dials, exhibits | High (artifact-heavy hero) | **Very high (making a case = the job)** | Very high | Medium (gimmick risk) | **8.5/10** |
| 4 · A Year, Kept | Medium — habit before outcome | High — scroll-as-year spine | Medium | High (cadence honesty) | High | Medium-high (skimmers) | 7/10 |
| 5 · Plain Proof | High — for the ICP; narrow outside it | High — anti-hype datasheet | Low-medium | High (honest AI is real) | High | Medium (austerity) | 8/10 |

## Recommendation

**Primary: Direction 3 — "The Case File."** It scores highest because it does
the one thing the current landing doesn't: it puts the *outcome* (a readiness
report with evidence) above the fold as a bespoke, screenshot-able artifact.
The metaphor is domain-true — "making your case" is literally the job the user
hires Cookd for — so the theatrical elements (exhibits, stamp, dial) earn their
place instead of decorating. It's also the direction that most naturally absorbs
the best pieces of the others: Plain Proof's will/won't contract slots in as
the "rules of evidence" section, and Review Week's hook works as its problem
framing.

**Runner-up: Direction 2 — "Review Week"** if the near-term goal is a cold-
audience launch where the first-screen hook matters more than product depth.

**If choosing purely on brand:** Direction 1. **If choosing purely on the
engineer beachhead:** Direction 5.

See `FABLE_LANDING_DIRECTIONS_REVIEW.md` for the post-build quality review, and
`/design-directions` in the running app for the live index.
