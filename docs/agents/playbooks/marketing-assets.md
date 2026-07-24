# Playbook — Marketing Assets Prep

Status: **current** · For: preparing launch/marketing assets — Product Hunt
gallery, OG concepts, social drafts, blog angles, Reddit-safe discussion
angles, Lemon Squeezy product imagery.

Publishing anything is **human-only** — this playbook produces drafts and
assets for Daniel to review and post.

## 1. Read first

[`../../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../../strategy/LAUNCH_MARKETING_PLAN_2026.md)
§7 (Required Assets), §8 (Launch Sequence), §9 (Channel Plan), §10 (Copy Bank)
— the asset list and approved copy live there. Plus
[`../../features/DESIGN_SYSTEM.md`](../../features/DESIGN_SYSTEM.md) (visual
signature) and [`../../architecture/logo-brand-notes.md`](../../architecture/logo-brand-notes.md)
(the kept-ledger seal + asset map).

## 2. Ground rules

- **Nothing invented:** no fake user counts, testimonials, revenue, or press.
  Pre-launch means the story is the product and the maker, not traction.
- **Screenshots show the demo account** (`pnpm db:seed` →
  `demo@cookd.work` / `cookd-demo`), never real user data; check the browser
  frame for personal details before capturing.
- Visuals carry the signature: warm paper, evergreen, brass moments, Fraunces —
  consistent with the OG image
  (`public/marketing/social/cookd-open-graph-1200x630.png`) so every surface looks
  like one product.
- Blog/long-form goes through the Eastbase voice (Claude Code: the
  `eastbase-blog-post` skill): practical, honest, founder/dev, useful even if
  the reader never buys.

## 3. Asset recipes

- **Product Hunt gallery (5–7 shots):** follow the §7 asset list — hero
  tagline card, capture flow (`/capture` paste → sorted drafts), win detail +
  strengthen, `/prep` readiness, brag-doc preview/export, pricing. Consistent
  viewport, seeded data, short benefit caption per shot.
- **OG image concepts:** variations must stay recognizably the "year, kept"
  system (seal, spine, ledger type) — propose as alternate static assets plus
  metadata specs, not off-brand mockups.
- **Social drafts (X/LinkedIn):** from the §10 copy bank; lead with the pain
  (forgotten wins at review time), show a real capture→artifact moment; one
  clear link; no hashtag walls.
- **Reddit-safe angles:** genuine discussion posts (e.g. "how do you track
  your wins between reviews?") where Cookd is disclosed as the OP's product in
  a comment or per-sub rules — never astroturf; check each subreddit's
  self-promo policy and say so in the draft.
- **Blog angles:** problem-first pieces from §9 (brag docs, review prep,
  invisible work) that would be useful with Cookd unnamed; product appears as
  the worked example. Long-form lives on Eastbase Lab, not cookd.work.
- **Lemon Squeezy imagery:** product card + checkout header reusing the OG
  composition; prices/copy identical to `plans.ts` and `/pricing`.

## 4. Verify & hand off

For each asset: where it will be used, source of every claim, and a
ready-to-review file/draft (screenshots under `.preview-shots/` or a listed
path; copy in the summary or a draft doc — don't scatter new files around the
repo). Report what's ready, what needs Daniel's judgment (pricing framing,
personal voice), and what's blocked on production access.
