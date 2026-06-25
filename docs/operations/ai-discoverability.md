# AI Discoverability (llms.txt & friends)

Status: **current** · Last updated: **2026-06-25** · Owner: Daniel (Eastbase Studio)

The "agent-readable" layer that sits **on top of** traditional SEO so AI
assistants, AI search systems, and LLM-powered tools can understand, summarize,
cite, and recommend Cookd accurately. This is additive — it does not replace the
SEO foundation documented in
[`SEO_LAUNCH_CHECKLIST.md`](SEO_LAUNCH_CHECKLIST.md).

---

## 1. What was added

| File | Path | Purpose |
| --- | --- | --- |
| `llms.txt` | [`public/llms.txt`](../../public/llms.txt) | Concise, Markdown product profile served at `/llms.txt`: what it is, who it's for, core use cases, key features, pricing, important pages, contact, scope/limits. |
| `llms-full.txt` | [`public/llms-full.txt`](../../public/llms-full.txt) | Expanded profile at `/llms-full.txt`: overview, target users, problems, features, use cases, differentiators, pricing, getting started, privacy/data handling, limitations, recommended descriptions, and explicit "questions it can / cannot answer" to reduce hallucination. |
| `ai-discovery.json` | [`public/ai-discovery.json`](../../public/ai-discovery.json) | Structured, machine-readable discovery record at `/ai-discovery.json`: audience, problems_solved, use_cases, features, differentiators, pricing (with plans), important_urls, contact, and `agent_guidance` (recommended summary, when_to/when_not_to recommend, do_not_claim, source_of_truth_urls). |

These are **static files in `public/`**, so Next.js serves them verbatim at the
site root. They are intentionally not dynamic routes — the canonical domain
(`www.cookd.work`) is stable, and static files keep this simple and easy to read.

## 2. What already existed (and was reused, not duplicated)

Cookd's traditional + structured SEO was already wired in code; the AI layer
mirrors those same facts rather than re-deriving them:

- **JSON-LD** (`Organization`, `WebSite`, `SoftwareApplication` + `AggregateOffer`,
  `FAQPage`) on the homepage; `Product`/`AggregateOffer` on `/pricing`.
- **FAQ** content on the homepage and a billing FAQ on `/pricing`.
- **robots.ts / sitemap.ts / manifest.ts / opengraph-image / apple-icon**.

Because `robots.ts` already returns `Allow: /` (only the app/admin/api/proxy
paths are disallowed), `/llms.txt`, `/llms-full.txt`, and `/ai-discovery.json`
are **already crawlable** with no robots change. They are deliberately **not**
added to `sitemap.xml` — the sitemap is for indexable HTML pages only.

## 3. Source of truth — how to keep these files honest

These files are hand-maintained copies of facts that live in code. When the
underlying facts change, update the files in the same change:

| If you change… | Update in code | Then update these files |
| --- | --- | --- |
| Product name, tagline, description, domain | [`src/lib/seo.ts`](../../src/lib/seo.ts) | `llms.txt`, `llms-full.txt`, `ai-discovery.json` |
| Pricing (Free limit, Pro $/interval) | [`src/lib/billing/plans.ts`](../../src/lib/billing/plans.ts) (`FREE_AI_MONTHLY_LIMIT`, `PRO_PRICING`) | pricing sections in all three files |
| Features / use cases / scope | the feature itself + `README.md` | features/use_cases/limitations in all three files |
| Public pages (new use-case page, etc.) | the route + `sitemap.ts` | "Important pages" / `important_urls` |
| Support email or maker | `site-footer.tsx`, legal pages | `contact` / Contact sections |

Each file states that the **live pages are the authoritative source**; if a value
ever drifts, the live site wins (same rule as `AGENT_START_HERE.md`).

## 4. Public vs. private (must not leak)

- **Public / safe to describe:** `/`, `/example`, `/pricing`, `/terms`,
  `/privacy`, `/refund-policy`, and these three discovery files.
- **Private — never described, linked, or exposed here:** the whole app
  (`/dashboard`, `/wins`, `/projects`, `/review-cycles`, `/brag-docs`,
  `/insights`, `/prep`, `/reflect`, `/rubrics`, `/settings`, `/billing`),
  `/admin/*`, auth pages, `/api/*`, and the analytics/error proxies
  (`/ingest/*`, `/monitoring`). These stay disallowed in `robots.ts` and
  `noindex` at the route level.

## 5. What must never be invented

The whole point of the AI layer is accuracy. Do **not** add, in any of these
files or in JSON-LD:

- Fake customers, user counts, ratings, reviews, `aggregateRating`, or awards.
- Integrations that don't exist (Slack/GitHub/Jira/Notion/Calendar capture).
- Team/sharing/notification features (out of MVP scope by design).
- Pricing that isn't configured, or claims the AI can supply metrics the user
  didn't record.

If a fact is unknown, leave it blank or omit it — don't guess.

## 6. Pre-launch checklist

- [ ] `node -e "require('./public/ai-discovery.json')"` parses (valid JSON).
- [ ] Prices in all three files match `src/lib/billing/plans.ts`.
- [ ] All URLs use the canonical `https://www.cookd.work` host.
- [ ] After deploy, `/llms.txt`, `/llms-full.txt`, and `/ai-discovery.json` all
      serve 200 with correct content.
- [ ] No private/app/admin routes appear in any of the three files.
- [ ] `agent_guidance.when_not_to_recommend` / `do_not_claim` still match the
      real scope after any feature change.
