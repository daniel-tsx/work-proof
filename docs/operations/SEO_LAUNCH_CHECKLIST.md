# SEO Launch Checklist

Status: **current** · Last updated: **2026-07-10** · Owner: Daniel (Eastbase Studio)

The SEO foundation for Cookd and the manual steps to finish at/after deploy.
Technical SEO (metadata, sitemap, robots, OG image, icons, structured data,
noindex) is **already wired in code** — this doc records what's there, what to
verify in production, and what's left for a human to do.

Companion docs: [`../strategy/LAUNCH_MARKETING_PLAN_2026.md`](../strategy/LAUNCH_MARKETING_PLAN_2026.md)
(positioning, channels, full content backlog),
[`DEPLOY.md`](DEPLOY.md) (production deploy), and
[`ai-discoverability.md`](ai-discoverability.md) (the AI-agent layer —
`/llms.txt`, `/llms-full.txt`, `/ai-discovery.json` — that sits on top of this
SEO foundation).

---

## 1. Product SEO summary

| Field | Value |
| --- | --- |
| **Product** | Cookd |
| **Domain** | `https://www.cookd.work` — **live on Vercel** (consistent with seed `demo@cookd.work` / email config). Code defaults to it; override with `NEXT_PUBLIC_SITE_URL`. |
| **Main audience** | Knowledge workers with formal reviews/promotions; **beachhead: software engineers & tech ICs**. |
| **Core problem** | Work impact is scattered and forgotten, so reviews/promotions/raises are decided on what you can *recall*, not what you did. |
| **Value proposition** | A private record of your work wins, turned into review drafts, promotion cases, and resume bullets — with AI that only ever uses what you actually did. |
| **Primary keyword themes** | brag document, performance review prep, self-review, promotion packet, work accomplishments tracker. |
| **Secondary themes** | resume bullet points, getting promoted (engineer), STAR method, work journal, competency/leveling rubric, invisible/glue work. |
| **Maturity** | MVP, **pre-launch**. Billing (Lemon Squeezy) and analytics are env-flagged and off by default. No public traction yet — no fake metrics anywhere. |

**Should be indexable:** `/` (home), `/example`, `/pricing`, `/terms`,
`/privacy`, `/refund-policy`, plus future public marketing pages (use-case
pages, public changelog). Long-form articles live on **Eastbase Studio Lab**
(separate site), not here.

**Should NOT be indexed:** the entire app (`/dashboard`, `/wins`, `/projects`,
`/review-cycles`, `/brag-docs`, `/insights`, `/prep`, `/reflect`, `/rubrics`,
`/settings`, `/billing`), `/admin/*`, auth pages (`/login`, `/signup`,
`/forgot-password`, `/reset-password`), `/api/*`, and the analytics/error
proxies (`/ingest/*`, `/monitoring`).

---

## 2. What was implemented (in code)

| Area | File(s) | Notes |
| --- | --- | --- |
| Shared SEO config | [`src/lib/seo.ts`](../../src/lib/seo.ts) | `SITE_URL`, copy, keywords, brand colors, seal SVG. Single source of truth. |
| Root metadata + theme color | [`src/app/layout.tsx`](../../src/app/layout.tsx) | `metadataBase`, title template, description, OG, Twitter, robots, authors/publisher (Eastbase), `viewport.themeColor`. |
| Homepage SEO + JSON-LD + FAQ | [`src/app/(marketing)/page.tsx`](../../src/app/(marketing)/page.tsx) | SEO title, canonical, FAQ section, and `WebSite` + `Organization` + `SoftwareApplication` + `FAQPage` structured data. |
| Example page canonical | [`src/app/(marketing)/example/page.tsx`](../../src/app/(marketing)/example/page.tsx) | `alternates.canonical`. |
| Pricing page + offers JSON-LD | [`src/app/(marketing)/pricing/page.tsx`](../../src/app/(marketing)/pricing/page.tsx) | Public Free/Pro pricing with value framing; `Product`/`AggregateOffer` JSON-LD; prices sourced from `src/lib/billing/plans.ts`. |
| Legal pages | `src/app/(marketing)/{terms,privacy,refund-policy}/page.tsx` | Shared `LegalLayout`; reflect the real stack (Gemini, Neon, Vercel, Resend, Lemon Squeezy, PostHog/Sentry); founder/legal TODOs inline. |
| Sitemap | [`src/app/sitemap.ts`](../../src/app/sitemap.ts) | `/sitemap.xml` — public pages only. |
| Robots | [`src/app/robots.ts`](../../src/app/robots.ts) | Allows `/`, disallows app/admin/api/proxies; references sitemap. |
| Web manifest | [`src/app/manifest.ts`](../../src/app/manifest.ts) | Name, theme/background color, SVG icon. |
| Favicons / app icons | [`src/app/icon.svg`](../../src/app/icon.svg) · `src/app/favicon.ico` · [`scripts/generate-icons.mjs`](../../scripts/generate-icons.mjs) | Brand seal as scalable SVG plus a generated 16/32/48px multi-size `.ico`; 192px and 512px manifest tiles are generated from the same mark. |
| OG image (1200×630) | [`public/marketing/social/cookd-open-graph-1200x630.png`](../../public/marketing/social/cookd-open-graph-1200x630.png) · [`src/app/layout.tsx`](../../src/app/layout.tsx) | ImageGen-backed Editorial Archive card with exact screenshot crops and explicit absolute OG/Twitter metadata. |
| Apple touch icon (180×180) | [`src/app/apple-icon.tsx`](../../src/app/apple-icon.tsx) | Seal on paper background. |
| Noindex on private areas | `(app)`, `(admin)`, `(auth)` layouts | `robots: { index: false, follow: false }`. |

**Verified locally** (build + dev): `pnpm typecheck`, `pnpm lint`, `pnpm build`
all pass. `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` serve correct
content with the `www.cookd.work` domain; `/marketing/social/cookd-open-graph-1200x630.png`
returns a 1200×630 PNG; `/apple-icon` a 180×180 PNG; homepage `<head>` has canonical, OG/Twitter
tags, theme-color, SVG icon, apple-touch-icon, and valid FAQPage +
SoftwareApplication JSON-LD; one H1 (the brand hook).

---

## 3. Metadata values in use

- **Site title template:** `%s · Cookd`
- **Default title (fallback):** `Cookd — a year of your work, kept`
- **Homepage `<title>`:** `Cookd — Your private work memory for career evidence`
- **Description (site-wide):** *Your private work memory: save wins, goals, and learning, then turn them into review drafts, promotion cases, and resume bullets — grounded only in your work.*
- **OG/Twitter title:** `Cookd — your private work memory for career evidence`
- **Twitter card:** `summary_large_image` (no handle set — add `twitter.creator`/`site` once a Cookd or Eastbase X handle exists; **[Needs clarification]**).
- **Publisher/author:** Eastbase Studio (`https://eastbase.studio`).

To change copy, edit `src/lib/seo.ts` (description/keywords) and the homepage
`metadata`/`FAQ` in `page.tsx`.

---

## 4. Structured data (JSON-LD) on the homepage

A single `@graph` with:
- **Organization** — Eastbase Studio (publisher).
- **WebSite** — Cookd.
- **SoftwareApplication** — Cookd (`applicationCategory: BusinessApplication`, `operatingSystem: Web`).
- **FAQPage** — the on-page FAQ Q&As (now nine, incl. pricing/cancellation/export).

**`offers` (Free/Pro) is now present** on the SoftwareApplication node (an
`AggregateOffer`, $0–$9.99) and a `Product`/`AggregateOffer` ships on `/pricing`,
both priced from `src/lib/billing/plans.ts` so they can't drift from checkout.
Still **no `aggregateRating`/`review`** — no real reviews yet, and fake values
are forbidden. **TODO:** confirm prices are final and `LEMONSQUEEZY_*` is set
before relying on the offer data publicly.

---

## 5. Analytics & tracking plan

**Already present (env-flagged):** Vercel Analytics + Speed Insights (traffic +
Web Vitals, no-op off Vercel) in the root layout; **PostHog** wired for product
analytics (client + server) — see [`OBSERVABILITY.md`](../features/OBSERVABILITY.md).
No SEO/marketing event instrumentation was added here (out of scope for SEO
setup) — this is the recommended plan to implement with the existing PostHog:

| Stage | Event | Where |
| --- | --- | --- |
| Awareness | `landing_view` (auto via pageviews) | marketing pages |
| Interest | `cta_click` (which CTA + location) | hero / final CTA / header |
| Interest | `example_view`, `faq_open` | `/example`, FAQ `<details>` |
| Activation | `signup_start`, `signup_complete` | auth |
| Activation | `first_win_captured` *(north-star leading indicator)* | win create |
| Activation | `first_ai_generation` | AI actions |
| Outbound | `external_link_click` (Eastbase, Product Hunt) | footer / launch banners |

Keep events few and meaningful (see LAUNCH_MARKETING_PLAN_2026 §12, Analytics
Plan). Don't add a waitlist event unless a waitlist ships.

---

## 6. Post-deploy launch checklist (manual)

`www.cookd.work` is already live (the previous deploy; this SEO work goes live on the next deploy). After it deploys:

- [x] **Domain & TLS:** site loads on `https://www.cookd.work` (HTTP 200, HSTS) — verified.
- [x] **www vs apex:** `www.cookd.work` is canonical — the apex permanently redirects to it (`308`, verified 2026-07-10).
- [ ] **Set `NEXT_PUBLIC_SITE_URL`** in production only if the host differs from `https://www.cookd.work` (otherwise the default is correct).
- [ ] **robots.txt:** open `/robots.txt` — confirm `Allow: /`, the disallows, and the correct `Sitemap:`/`Host:` lines.
- [ ] **sitemap.xml:** open `/sitemap.xml` — confirm absolute prod URLs and only public pages.
- [ ] **Indexability:** view-source `/` and `/example` (should be indexable); confirm `/dashboard`, `/login`, `/admin` emit `noindex`.
- [ ] **OG preview:** test `/` with the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/), [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), and X — image, title, description render. (Slack/Reddit reuse OG.)
- [ ] **Rich results:** run `/` through Google's [Rich Results Test](https://search.google.com/test/rich-results) — FAQPage + SoftwareApplication valid (warnings about missing `offers` are expected until pricing is public).
- [x] **Favicon/app icons:** SVG + multi-size `.ico`, apple-touch-icon, manifest, and 192px/512px tiles all return `200` (verified 2026-07-10).
- [ ] **Mobile usability:** check `/` and `/example` on mobile (PageSpeed Insights / real device).
- [ ] **404:** confirm a clean `/not-found` page.
- [ ] **Google Search Console:** add the property, verify (DNS or the Vercel domain), **submit `https://www.cookd.work/sitemap.xml`**, request indexing for `/` and `/example`.
- [ ] **Bing Webmaster Tools:** add the site, submit the sitemap (can import from GSC).
- [ ] **Analytics:** confirm Vercel Analytics records visits and (if PostHog keys are set) events fire.
- [ ] **Monitor first crawl:** watch GSC Coverage/Pages for the first index over the following days.

---

## 7. Social / launch sharing checklist

- [ ] OG image looks right at small sizes (X timeline, Slack unfurl).
- [ ] Title/description read well out of context (no truncation mid-word).
- [ ] Product name "Cookd" and domain `www.cookd.work` consistent everywhere.
- [ ] Product Hunt: gallery uses the same OG/demo assets; tagline matches the homepage.
- [ ] Add an X handle to `twitter.creator`/`site` once one exists.
- [ ] A 60–90s silent demo (capture → strengthen → export) for the hero + PH + X (see LAUNCH_MARKETING_PLAN_2026 §7, Required Assets).

---

## 8. Content SEO backlog (compact)

Full plan in
[`LAUNCH_MARKETING_PLAN_2026.md`](../strategy/LAUNCH_MARKETING_PLAN_2026.md)
§9 (Channel Plan) / §10 (Copy Bank). SEO-priority subset:

**Articles / guides (on Eastbase Lab, link to Cookd):**
1. How to write a brag document (with a template)
2. Performance review self-evaluation examples for engineers
3. How to get promoted as a software engineer
4. What goes in a promotion packet (worked example)
5. STAR method examples for performance reviews
6. How to track your accomplishments at work
7. How to make invisible/glue work count at review time
8. Resume bullet points from your real work (without exaggerating)
9. Self-review mistakes that make you sound less impressive
10. AI for performance reviews: useful vs. dangerous (the fabrication problem)

**Use-case pages (on cookd.work, when built):** `/for-engineers`,
`/for-managers`, `/performance-review-prep`, `/promotion-prep`,
`/resume-bullets`. Add each to `sitemap.ts`.

**Comparison pages:** "Cookd vs a Notion/Google-Doc brag doc" (the real
alternative is DIY). "Brag doc app vs spreadsheet." (Skip generic
"alternative to [competitor]" — no single incumbent to target.)

**Glossary/education:** `/glossary` — what is a brag document, promotion packet,
STAR method, competency/leveling framework, self-review.

**FAQ topics already on the homepage:** privacy, AI fabrication, integrations,
vs Notion, works-without-AI, pricing, cancellation, data export/deletion, who's
behind it. `/pricing` carries its own billing-focused FAQ.

---

## 9. What NOT to spend time on (yet)

- Keyword stuffing, thin AI-spun pages, or building 15 comparison pages before one guide ranks.
- Chasing head terms a new domain can't rank for (e.g. "resume builder").
- `offers`/rating schema until pricing is public and reviews are real.
- A full PWA (no service worker; the manifest is just for icon/name consistency).
- Paid SEO tools/backlinks pre-launch.

---

## 10. Remaining questions ([Needs clarification])

Domain is **resolved**: `www.cookd.work` (live). Open items:

1. **X/social handle** for `twitter.creator`/`site` and Product Hunt.
2. **Billing at launch:** the `/pricing` page, landing pricing section, FAQ, and `offers` JSON-LD are now live — **confirm the $9.99/mo · $99/yr prices are final and the `LEMONSQUEEZY_*` env is configured** before driving traffic to Pro. (When billing is unconfigured the app still runs with no plan limits.)
3. **Legal pages:** `/terms`, `/privacy`, `/refund-policy` are live with template language — **a human (founder/legal) must review** the marked TODOs: operating entity, jurisdiction/governing law, refund window, and whether an EU/UK cookie-consent banner is required.
