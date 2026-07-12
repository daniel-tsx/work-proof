# Project Quality Bar

Status: **current** · Last updated: **2026-07-03**

What "good enough to ship" means on Cookd. Apply this before calling any work
done; the launch/polish playbooks and prompts all point here.

## Landing & marketing pages

- **Pass:** a cold visitor knows within one viewport what Cookd is (private
  work memory → career evidence), who it's for, and why to trust it (private
  by default, nothing invented). Sections advance the year-kept story;
  pricing matches `plans.ts`; JSON-LD matches visible copy.
- **Fail:** "Supercharge your career with AI" hero; logo walls or testimonial
  cards (we have none); a generic three-feature-cards section that could sell
  any SaaS; pricing hand-typed anywhere.

## App & dashboard

- **Pass:** every route has designed empty/loading/error states — empty states
  orient and invite the next capture (`ArchiveState` patterns), skeletons
  match the real layout, errors are honest and recoverable. Numerals are
  typeset (ledger bands, Fraunces), charts are the bespoke token-driven SVGs.
- **Fail:** "No data yet." with nothing to do; a default spinner on a content
  page; a recharts import; a stat row of five identical gray cards; an AI
  result shown without its `source` honesty.

## Copy & content

- **Pass:** Cookd vocabulary (wins, kept, evidence, review-ready, receipts);
  AI always framed as grounded drafting from *your* wins; consistent names
  (Cookd / Eastbase Studio / support@eastbase.studio / www.cookd.work).
- **Fail:** invented traction ("Join 1,000+ engineers"), guaranteed outcomes
  ("get promoted faster"), placeholder text surviving into a commit, the same
  fact told two different ways on two surfaces.

## Trust & commercial readiness

- **Pass:** legal pages reflect the real stack; billing surfaces agree with
  `plans.ts` and degrade correctly when unconfigured; upgrade prompts appear
  exactly where a Free user hits a Pro gate; refund policy honest.
- **Fail:** a Pro feature silently failing for Free users (or silently free);
  checkout copy promising what the product doesn't do; billing UI visible
  when billing is unconfigured.

## SEO / social metadata

- **Pass:** public pages indexable with accurate titles/descriptions/
  canonicals; app/auth/admin `noindex`; OG image renders the current
  tagline; sitemap = public pages exactly.
- **Fail:** metadata describing a previous positioning; an indexable app
  route; OG/Twitter falling back to defaults.

## AI-agent discoverability

- **Pass:** `/llms.txt`, `/llms-full.txt`, `/ai-discovery.json` match the
  live product (features, pricing, URLs, limitations) and their
  `do_not_claim` guidance is current.
- **Fail:** llms files describing features that don't exist (or missing ones
  that do); pricing drift; private surfaces described.

## Accessibility

- **Pass:** keyboard-navigable forms and dialogs, focus visible, labels/alt
  text present, semantic headings, contrast holds in both themes, motion
  respects `prefers-reduced-motion` (spine/reveals degrade to static).
- **Fail:** click-only interactions, icon buttons without names, brass-on-
  paper text below contrast, GSAP animation running under reduced motion.

## Performance

- **Pass:** server-rendered by default; client JS only where interaction
  demands it; no new heavy dependencies for solvable-with-SVG/CSS problems;
  `pnpm build` clean.
- **Fail:** a chart library for one graph; client-side data fetching where a
  Server Component works; a marketing page shipping app-sized bundles.

## Security basics

- **Pass:** every new query/action owner-scoped (`userId`; mutations match
  `(id, userId)`); cross-entity links validate both rows' ownership;
  entitlements checked in the action **before** AI credits; webhook
  verification untouched; no private data in logs/analytics.
- **Fail:** client-side-only gating of private data or Pro features; an
  unscoped `db.select` outside `src/lib/admin/`; secrets or win content in a
  log line.

## Documentation

- **Pass:** behavior changes land with their doc updates in the same change;
  status lines accurate; superseded docs archived with pointers; claims in
  docs derivable from code.
- **Fail:** a doc describing the previous architecture as current; two docs
  claiming to be the source of truth for one fact; a deleted (rather than
  archived) doc.

## Handoff

- **Pass:** outcome-first summary; commits listed; verified vs assumed
  separated; failures reported with output; next steps mapped to
  `docs/agent-prompts/`.
- **Fail:** "everything works" with no checks run; hidden failed builds;
  next-agent-must-rediscover-everything endings.

## Never do

Generic SaaS copy · invented metrics/testimonials/logos · gradient page
backgrounds or off-token colors · placeholder-looking UI in commits · empty
dashboards with no invitation · broken 375px layouts · client-side-only
access checks · stock chart libraries · docs that contradict the product ·
claiming checks pass without running them; overstating the focused AI suite as a
broad application test suite.
