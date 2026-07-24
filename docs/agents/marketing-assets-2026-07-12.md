# Marketing Assets — Launch Review Pack

Status: **draft for review** · Prepared: **2026-07-12** · Owner sign-off: **Daniel (human-only)**

Everything here is a **draft for Daniel to review**. Nothing has been published,
scheduled, or sent. Publishing, posting, and uploading are human-only steps.

Source method: [`docs/agent-prompts/marketing-assets-prep.md`](../agent-prompts/marketing-assets-prep.md)
+ [`docs/agents/playbooks/marketing-assets.md`](playbooks/marketing-assets.md).
Copy and claims trace to [`LAUNCH_MARKETING_PLAN_2026.md`](../strategy/LAUNCH_MARKETING_PLAN_2026.md)
(§4 messaging, §9 channels, §10 copy bank), [`src/lib/billing/plans.ts`](../../src/lib/billing/plans.ts),
[`src/app/(marketing)/pricing/page.tsx`](../../src/app/(marketing)/pricing/page.tsx), and the
screenshots Daniel captured.

---

## 0. Read-me: two things that need your call before anything ships

1. **Account identity in the screenshots.** Per your instruction, the gallery keeps
   all 13 shots **as captured** — signed in as your real account (sidebar
   "Daniel Nguyen / daniel.from.eastbase.studio…", brag doc "Author: Daniel Nguyen").
   The *content* (wins, projects, insights, the generated review) is seed/demo data
   and safe. The playbook's default is the demo account (`Jordan Rivera / demo@cookd.work`
   via `pnpm db:seed`) — using your real name instead is a legitimate founder-led choice,
   just a deliberate one. **Decision is yours; noted, not changed.**

2. **Billing screenshot (`13-billing-pro.png`) exposes personal payment info** — a card
   ending **2485**, renewal date, and your account email. You chose to keep all 13 as-is,
   so it's included, but a card last-4 + email in a public gallery is worth a second look
   **before you upload that specific frame**. Recommendation: either drop this frame from
   the public gallery, or re-shoot the billing screen on the demo account. It's kept in
   the set for now; flagged so the choice is deliberate.

Neither is a blocker for the rest of the pack.

---

## 1. Product Hunt gallery

Curated, web-optimized copies of your raw 4K captures live in
[`public/marketing/gallery/`](../../public/marketing/gallery) — renamed, ordered, and
downscaled to a consistent **1920×1080** (≈40–250 KB each, 1.2 MB total). Raw originals
remain in `public/marketing/screenshots/`.

**Recommended 7-shot PH narrative** (hook → habit → magic → payoff → proof → structure → offer).
Captions are short, benefit-first, no hype; every claim is product-true.

| # | File | Screen | Caption (draft) | Destination |
|---|------|--------|-----------------|-------------|
| 1 | `01-landing-hero.png` | Landing hero | **Two minutes now. A promotion case in December.** Keep a win when it happens; the year compounds into your case. | PH gallery lead · social |
| 2 | `02-dashboard.png` | Dashboard | Your year, kept — wins, momentum, next review, and where your impact concentrates, on one calm page. | PH gallery |
| 3 | `03-capture-ai.png` | Capture (AI) | Paste a messy recap. Cookd sorts it into wins, goals, and learning you review before saving — nothing invented. | PH gallery · demo still |
| 4 | `04-brag-doc-review.png` | Brag doc output | One record, many outputs: a review draft built from your kept wins, ready to copy, format, or export to PDF. | PH gallery (hero shot) · LinkedIn |
| 5 | `05-insights.png` | Insights | See the patterns — wins over time, how much of your evidence is review-ready, and where impact clusters. | PH gallery |
| 6 | `06-review-cycles.png` | Review cycles | Define the windows you're collecting evidence for, and prepare early instead of all at once. | PH gallery |
| 7 | `07-pricing.png` | Pricing | The record is free. Pro is the AI coach and exports for when the year has to become a case. | PH gallery (final) |

**Alternates / secondary set** (also named and optimized, for swaps or other channels):
`08-projects.png` (group wins into a coherent story), `09-new-win.png` (the manual capture
form — situation / action / impact), `10-new-goal.png`, `11-new-learning.png`,
`12-landing-working-year.png` (the "A working year" scrollytelling + "24 wins" payoff — a
strong social/OG still), `13-billing-pro.png` (see §0.2 caution).

### Gaps vs. the ideal §7 shot list (recommend capturing before PH)

The playbook's ideal gallery wants a few frames we don't have yet:

- **Capture *result*** — the paste screen is captured (`03`), but not the **sorted drafts**
  it produces. The "paste → structured wins" before/after is the single most convincing
  moment; worth a second capture.
- **Win detail + Strengthen** — no shot of an individual win with the AI "strengthen"
  coaching (STAR framing / missing-proof prompts). This is a core differentiator.
- **Promotion prep / readiness** — no shot of wins mapped to a rubric (`/prep`). `05-insights`
  is analysis, not the readiness report.
- **60–90s silent demo video/GIF** — still a §7 must-have and not covered by stills.

---

## 2. Product Hunt copy pack

Tagline, maker comment, Show HN, LinkedIn, and X drafts already exist, approved, in
[`LAUNCH_MARKETING_PLAN_2026.md` §10](../strategy/LAUNCH_MARKETING_PLAN_2026.md). **Use those
as the source of truth** — they are not duplicated here. This section adds the pieces §10
doesn't cover.

- **Tagline (from §4, ≤60 chars):** *Private proof for reviews, promos, and resumes.*
- **Maker comment / Show HN / LinkedIn / X drafts:** see §10 copy bank. No changes proposed.

### First comment (new — pairs with the §10 maker comment)

> The one thing I'd flag honestly: Cookd only works with wins you actually capture. There's
> no integration reading your Slack or GitHub in the background — you paste or type what
> happened, and the AI structures and sharpens it without inventing metrics or names. That's
> a deliberate tradeoff (privacy and trust over auto-magic), and I'd genuinely like to hear
> whether that's the right call for how you'd use it. If AI is off, everything still works
> with deterministic fallbacks. Happy to answer anything about the grounding, the exports,
> or the rubric mapping.

*Source: grounding + fallback behavior per `pricing/page.tsx` and marketing plan §2/§10;
no traction claimed.*

### FAQ (new — assembled from §4 objection-handling + pricing page)

Ready to paste into the PH "maker" area or a launch tweet. All answers are product-true:

- **Is my data private?** Single-user by design. No team workspace, no required
  integrations, no manager visibility unless *you* export or share. *(plan §2, §4)*
- **Does the AI make things up?** It's grounded only in wins you captured and won't invent
  metrics, names, or outcomes. Every AI feature has a deterministic fallback. *(pricing page,
  plan §4)*
- **What does it cost?** Free forever for keeping the year by hand + 10 AI generations/month.
  Pro is **$9.99/mo or $99/yr (2 months free)** for unlimited AI capture, the goal & learning
  coach, premium exports, and custom rubrics. *(`plans.ts`)*
- **Do I need a card to start?** No. Free needs no card. *(pricing page)*
- **What if I stop paying?** Nothing is deleted — you keep your record on Free; only Pro-only
  features pause. *(pricing page)*

---

## 3. Social drafts (X / LinkedIn)

Primary launch posts live in §10 (LinkedIn launch post; three short X posts). Reuse them.
Two **screenshot-paired** variants below, for when a visual leads:

- **X — the payoff shot (`04-brag-doc-review.png`):**
  > Performance reviews shouldn't be a memory test. This review draft was built from wins I
  > kept through the year — not reconstructed the night before. Grounded in real evidence,
  > exported in a click. Capture now, make the case later.
  *One image, one link. No hashtags.*

- **LinkedIn — the "working year" shot (`12-landing-working-year.png`):**
  > A few minutes a month, and a year of work quietly becomes a case you can make. That's
  > the whole idea behind what I've been building: keep the win when it happens, and let
  > December take care of itself. Curious how others keep track between reviews — doc,
  > spreadsheet, memory?
  *Opens a conversation; product stays in the background.*

*No user counts, revenue, or testimonials — none exist pre-launch (plan §16).*

---

## 4. Reddit-safe discussion angles

Reddit is **discussion-first, never an ad** (playbook §3; blog-skill Reddit rule). Each angle
below is a genuine question or lesson; Cookd is disclosed as *the thing I built* only where
the sub allows and only in a comment, never the lead. **No links unless the sub explicitly
permits and it's natural.** Confirm each sub's current self-promo rule before posting — rules
change and mods enforce unevenly.

| Sub | Angle (lead with the problem) | Self-promo rule to verify |
|-----|-------------------------------|---------------------------|
| r/ExperiencedDevs | "How do you track your wins between performance reviews?" — share your own approach first, ask theirs. | Strict; no promo posts. Product only as an honest aside in a comment if asked. **Verify.** |
| r/cscareerquestions | "The 10 things engineers forget to put in their self-review" — teach the list; mention the tool once, in a comment. | Self-promo generally disallowed as a post; verify current rules + mod tolerance. |
| r/EngineeringManagers | "Your reports rely on memory at calibration — what do you ask them to keep?" — manager-angle discussion. | Verify; keep it about the practice, not the product. |
| Indie Hackers | Build-in-public: "Why I made the AI *refuse* to invent metrics in a career tool" — a real product decision. | Self-promo friendly; still lead with the lesson. |
| r/SideProject | Launch-style share is allowed here — screenshot + honest "what it does / what it doesn't." | Promo allowed; disclose it's yours. |

**Pattern for every sub (playbook §9):** teach the problem → share a template/example →
mention Cookd once as the tool you built → ask for feedback from people with upcoming reviews.
Disclose maker status. Never astroturf.

---

## 5. Blog angles (Eastbase Lab)

Long-form publishes on **Eastbase Studio Lab**, not cookd.work (plan §9). These are
**problem-first angles**, not drafts — each would be useful even if the reader never opens
Cookd, with the product appearing only as the worked example. Written to the Eastbase voice
(practical, honest, founder/dev; no hype, no invented metrics). **Each needs one real anchor
from you** — an actual moment, decision, or number from building/using Cookd — before it
becomes a draft; I've marked where. Full drafts should run back through the `eastbase-blog-post`
skill.

1. **"Why I made the AI refuse to invent metrics"**
   *Type:* build-in-public / AI-workflow · *Reader:* AI-heavy builders, careful engineers.
   *Thesis:* The dangerous version of AI for career docs invents polish; the useful version
   starts from real evidence and asks instead of fabricating. *Anchor needed:* the actual
   design decision + how the deterministic fallback works in practice. *Cookd's line:* the
   grounding rule is the worked example. *(Ties to plan §4, pricing-page fallback note.)*

2. **"The work you can't remember at review time"**
   *Type:* practical essay · *Reader:* engineers/ICs before review season.
   *Thesis:* Impact is real but scattered across PRs, tickets, Slack, and meetings; by review
   time it's gone. The fix is a capture *habit*, not a better memory. *Anchor needed:* a real
   example of a win you almost lost. *Cookd's line:* one paragraph on why "capture when it
   happens" beats reconstruction.

3. **"Two minutes a month vs. the December scramble"**
   *Type:* dogfooding · *Reader:* solo devs / small-team builders.
   *Thesis:* A tiny recurring habit compounds into a case; a last-minute sprint doesn't.
   *Anchor needed:* your own before/after — what your review prep looked like before keeping
   a record vs. after. *Cookd's line:* the "working year → 24 wins → review draft" flow as
   the concrete illustration (mirror `12-landing-working-year.png`).

4. **"A brag doc that doesn't feel like bragging"**
   *Type:* product story · *Reader:* people who resist self-promotion.
   *Thesis:* Reframe from "bragging" to "keeping accurate proof so important conversations
   are fairer and less dependent on memory" (plan §4 objection). *Anchor needed:* why this
   framing mattered to you personally. *Cookd's line:* how the structure (situation/action/
   impact, evidence strength) encodes that reframing.

5. **"Cookd vs. a Notion doc"** *(comparison — plan §9 piece #10)*
   *Type:* practical comparison · *Reader:* people already keeping a doc.
   *Thesis:* A doc is easy to start in January and abandoned by February; the missing piece
   is continuity and turning raw notes into evidence — not more template. *Anchor needed:*
   an honest account of where a plain doc actually breaks down for you. Keep it fair, not a
   strawman.

---

## 6. Lemon Squeezy product imagery (spec)

Reuse the OG composition so checkout looks like one product (playbook §3). **Prices must match
`plans.ts` exactly** — or, safer, keep prices *off* the baked imagery since Lemon Squeezy
renders the real variant price and static art can drift. These are **specs**, not built files.

**Shared system:** warm paper `#faf9f5`, ink `#2a2622`, evergreen `#37685b`, brass `#b0894c`;
brass 1px hairline frame (the "official record" cue); the kept-ledger **seal**
(`public/brand/logo-mark.svg`); Fraunces display + Geist. No gradients, no stock imagery.

- **Store / product logo (square, ~512×512):** seal on paper inside a brass hairline ring.
  Reuse `public/icon-512.png` or export from `public/brand/logo-mark.svg`. No text.
- **Product thumbnail / cover (~1200×675, 16:9):** OG layout minus the footer year-spine —
  seal + "Cookd" lockup top-left, headline *"Private proof for reviews, promos, and resumes,"*
  one-line subhead. Keep price **off**.
- **Checkout header (wide banner):** paper + brass frame, seal + "Cookd Pro", subhead
  *"Unlimited AI capture, the goal & learning coach, premium exports, and your company's own
  rubric."* If a price is shown, it must read exactly **$9.99/mo · $99/yr (2 months free)**
  (`plans.ts`).

*Copy source: `pricing/page.tsx` PRO_FEATURES + `plans.ts` PRO_PRICING. Confirm final Lemon
Squeezy image slots/sizes in the LS dashboard.*

---

## 7. OG image concept note

The current OG ([`public/marketing/social/cookd-open-graph-1200x630.png`](../../public/marketing/social/cookd-open-graph-1200x630.png), 1200×630) is
strong and on-system: evergreen cloth, warm paper, brass ledger details, the
real dashboard and performance-review UI, and *"Turn work wins into career
evidence."* **No change recommended for the default.** Optional launch-moment variants, all staying inside
the "year, kept" system (proposed as **written specs / drafts only — no code changed**):

- **Variant A — "Kept ledger" close-up:** swap the value line for three ruled ledger entries
  (mini kept-wins) under the brass "kept" rule, echoing the mark. Keeps the spine footer.
- **Variant B — Payoff card:** headline *"A year of work, kept,"* with a small "24 wins →
  review draft" motif from the landing's December payoff (`12-landing-working-year.png`).
  Numbers are illustrative of the *demo* year, not a product claim.
- **Variant C — Per-page OG (later):** when `/for-engineers`, `/performance-review-prep`,
  etc. ship (plan §9), give each a headline-swapped OG on the same frame.

If any variant is built, do it as an `opengraph-image.tsx` route and run `pnpm typecheck && lint`.

---

## 8. Claim sourcing (audit)

Every factual claim used above traces to code or an approved doc. No traction invented.

| Claim | Source |
|-------|--------|
| Free = 10 AI generations/month, unlimited manual wins/goals/learning, default rubric, Markdown copy/download, single-user | `plans.ts` (`FREE_AI_MONTHLY_LIMIT`), `pricing/page.tsx` (`FREE_FEATURES`) |
| Pro = $9.99/mo or $99/yr, 2 months free; unlimited AI, goal evidence analysis, learning synthesis, premium exports, custom rubrics | `plans.ts` (`PRO_PRICING`, `ENTITLEMENTS.pro`), `pricing/page.tsx` (`PRO_FEATURES`) |
| AI grounded in user wins, doesn't invent; deterministic fallback | `pricing/page.tsx` closing note; plan §2/§4 |
| Private, single-user, no required integrations, no manager visibility | plan §2/§4; product structure |
| Exports: Copy / Markdown / Copy formatted / Save as PDF | screenshot `04-brag-doc-review.png`; `canExport` entitlement |
| Positioning, taglines, objections, channel/copy | plan §4, §9, §10 |
| Brand colors, seal, OG composition | `src/lib/seo.ts` (`BRAND`, `SEAL_SVG`), `opengraph-image.tsx`, logo-brand-notes |

**Deliberately avoided:** no email/reminder claims in public copy (the capture-reminder cron
is intentionally dormant pre-launch); no user counts, revenue, testimonials, ratings, or
employer logos (plan §16).

---

## 9. Needs Daniel's judgment

- **§0.1** Founder identity vs. demo account in public shots — your call (kept as-is).
- **§0.2** Billing shot exposes card last-4 + email — decide before uploading `13-billing-pro.png`.
- **Pricing is final?** `pricing/page.tsx` carries a founder TODO to confirm `$9.99/mo` /
  `$99/yr` and that Lemon Squeezy billing is live before pointing real traffic at Pro.
- **Blog anchors** — each angle in §5 needs one real moment/number from you before drafting.
- **Voice calls** — Reddit maker-disclosure phrasing and the "brag" framing are personal;
  review before posting.

## 10. Blocked / human-only

- **Publishing everything** — PH submission, posts, Reddit, LS imagery upload: human-only.
- **Demo video/GIF** (§7 must-have) — not producible from stills; needs a screen recording.
- **Missing gallery frames** (capture result, win+strengthen, `/prep` readiness) — need a
  recapture pass (ideally on `demo@cookd.work`).
- **Production/billing state** — confirm `LEMONSQUEEZY_*` env + live Pro before promoting Pro.

---

## 11. Platform-ready raster exports

The 1920×1080 gallery in §1 remains the general-purpose source set. The exports
below are additional, platform-specific review files generated from the same
screenshots without rewriting any screenshot pixels or testing-account details.

### Product Hunt

Product Hunt currently recommends a **240×240** square thumbnail and
**1270×760** gallery images. Source:
[How to post a product](https://help.producthunt.com/en/articles/479557-how-to-post-a-product).

| File | Story beat |
| --- | --- |
| [`thumbnail-240.png`](../../public/marketing/product-hunt/thumbnail-240.png) | Cookd product thumbnail |
| [`gallery-01.png`](../../public/marketing/product-hunt/gallery-01.png) | Literal promise / landing hero |
| [`gallery-02.png`](../../public/marketing/product-hunt/gallery-02.png) | Messy recap capture |
| [`gallery-03.png`](../../public/marketing/product-hunt/gallery-03.png) | The year-kept dashboard |
| [`gallery-04.png`](../../public/marketing/product-hunt/gallery-04.png) | Evidence patterns / insights |
| [`gallery-05.png`](../../public/marketing/product-hunt/gallery-05.png) | Review draft and export actions |
| [`gallery-06.png`](../../public/marketing/product-hunt/gallery-06.png) | Free / Pro pricing |

Recommended Product Hunt description (185 characters):

> Your private work memory: save wins, goals, and learning, then turn them into review drafts, promotion cases, and resume bullets — grounded only in your work.

### Lemon Squeezy

Lemon Squeezy currently recommends high-quality product media up to 10 MB in a
**4:3** aspect ratio. Source:
[Adding Products — Media](https://docs.lemonsqueezy.com/help/products/adding-products#media).

| File | Use |
| --- | --- |
| [`product-media-cookd-pro.png`](../../public/marketing/lemon-squeezy/product-media-cookd-pro.png) | Primary product / checkout media, 1600×1200 |
| [`product-media-review-draft.png`](../../public/marketing/lemon-squeezy/product-media-review-draft.png) | Secondary product-tour media, 1600×1200 |

These built files supersede the “not built” implementation status in §6 while
retaining that section's rationale. Prices shown match `plans.ts` as of this
review; Daniel still needs to verify the live Lemon Squeezy variants before use.

### Static social / OG concepts

| File | Direction |
| --- | --- |
| [`og-year-kept.png`](../../public/marketing/social/og-year-kept.png) | Brand-first year-spine concept, 1200×630 |
| [`og-capture-to-evidence.png`](../../public/marketing/social/og-capture-to-evidence.png) | Literal screenshot-led concept, 1200×630 |

These are static review concepts. The live `opengraph-image.tsx` route was not
changed, and §7's code-variant ideas remain optional.

## 12. Raw screenshot rename map

All source screenshots remain 3840×2160 PNGs. Daniel confirmed the visible
testing account is acceptable for these drafts. The billing-shot warning in §0.2
still merits a deliberate final check before public upload.

| Original | Descriptive filename |
| --- | --- |
| `msedge_AmKZybQDyp.png` | `app-goal-new.png` |
| `msedge_bxhbgNxcD6.png` | `app-win-new.png` |
| `msedge_csoldmCdCR.png` | `app-brag-doc-performance-review.png` |
| `msedge_d9ro1Ztcys.png` | `app-billing-pro.png` |
| `msedge_e5aY7aqruZ.png` | `app-capture-notes.png` |
| `msedge_G5umInJu3W.png` | `app-dashboard-year-kept.png` |
| `msedge_KQ9hGVVYqh.png` | `landing-pricing-comparison.png` |
| `msedge_lMKOF3WTkq.png` | `app-projects.png` |
| `msedge_M9UB800w3s.png` | `landing-year-timeline-review-draft.png` |
| `msedge_MqBFsoSBZv.png` | `landing-hero-year-kept.png` |
| `msedge_QVKwfKiWix.png` | `app-learning-new.png` |
| `msedge_tc3H8GCPY0.png` | `app-insights.png` |
| `msedge_ZC6W6xepWH.png` | `app-review-cycles.png` |

## 13. Current Reddit rule checks

Rules change; re-check on the day of posting.

- **r/cscareerquestions:** use the official monthly self-promotion thread rather
  than a standalone product post. The July 2026 thread explicitly invites
  career-related projects and services:
  [July 2026 thread](https://www.reddit.com/r/cscareerquestions/comments/1usg4no/official_monthly_self_promotion_thread_for_july/).
- **r/ExperiencedDevs:** the latest directly located moderator guidance treats
  repeated external-link posts across multiple communities as spam and is more
  receptive to material written specifically for the community. Ask moderators
  first and keep the post native, useful, and link-free:
  [moderator rule note](https://www.reddit.com/r/ExperiencedDevs/comments/o8ngea/two_new_rules/).

## 14. Production method and verification

- Deterministic screenshot compositing only; no image model repainted the UI or
  text. The image-generation workflow was used to choose the correct non-AI path
  for exact product screenshots.
- Cookd brand constants: `src/lib/seo.ts`, `docs/features/DESIGN_SYSTEM.md`, and
  `docs/architecture/logo-brand-notes.md`.
- Every final PNG opened successfully; Product Hunt, Lemon Squeezy, and OG files
  match the dimensions stated above and are under 10 MB.
- `pnpm typecheck`: passed.
- `pnpm lint`: passed.
