# Prompt — Marketing Assets Prep

Use before a launch moment to produce review-ready assets (nothing gets
published by the agent). Best model: Fable-tier for concepts, Codex/Sonnet for
screenshot mechanics. Copy everything below the line.

---

You are working in the Cookd repository. Cookd is pre-launch: the story is the
product and the maker — **no traction claims exist, so none may appear**. Your
task: prepare **«WHICH ASSETS: Product Hunt gallery / OG concepts / social
drafts / blog angles / Reddit angles / Lemon Squeezy imagery»** for Daniel to
review. You produce drafts and files; publishing is human-only.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/marketing-assets.md` (your method + per-asset recipes),
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §7–10,
`docs/features/DESIGN_SYSTEM.md`, `docs/architecture/logo-brand-notes.md`.

**Steps:**
1. For screenshots: `pnpm db:seed` locally, sign in as the demo account
   (`demo@cookd.work` / `cookd-demo`), capture the playbook's shot list at a
   consistent viewport; store under `.preview-shots/` with descriptive names.
2. For OG/imagery concepts: propose as `opengraph-image.tsx` variants or
   written specs staying inside the "year, kept" visual system.
3. For copy (PH tagline/description, X/LinkedIn drafts, Reddit angles): draft
   from the §10 copy bank; per-platform tone; disclose maker status in Reddit
   angles and note each subreddit's self-promo rule.
4. For blog angles: problem-first outlines (per §9) that would be useful with
   Cookd unnamed; note they publish on Eastbase Lab, not cookd.work. (Claude
   Code: apply the `eastbase-blog-post` skill for any drafted long-form.)
5. Collect everything into one review doc:
   `docs/agents/marketing-assets-«date».md` — asset, destination, source of
   each claim, open questions.

**Scope boundaries:** assets + the review doc. No product-code changes (except
proposed OG variants clearly marked as drafts), no publishing, no scheduling,
no new marketing pages.

**Quality bar:** every claim sourced from code/docs; demo data only in
screenshots; visuals consistent with the OG/seal system; copy in the Cookd
voice (private, kept, evidence — no hype, no hashtag walls).

**Safety:** nothing posted anywhere; no production; no pushes; no real user
data on screen.

**Checks:** `pnpm typecheck && pnpm lint` if any code (OG drafts) changed;
otherwise verify screenshots/copy against the live local app.

**Git:** one commit: `docs: prepare launch marketing assets for review`.

**Report:** what's ready (with paths), what needs Daniel's judgment, what's
blocked on production access or human-only steps.
