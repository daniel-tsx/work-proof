# Playbook — AI-Agent Discoverability

Status: **current** · For: keeping Cookd accurately understood, cited, and
recommended by AI assistants and AI search systems.

Cookd already ships a full agent-readable layer — this playbook is about
**keeping it honest and in sync**, not adding more surface.

## 1. Read first

[`../../operations/ai-discoverability.md`](../../operations/ai-discoverability.md)
(the layer's design + sync table — the core doc for this task) and
[`../../operations/SEO_LAUNCH_CHECKLIST.md`](../../operations/SEO_LAUNCH_CHECKLIST.md)
(the SEO foundation underneath it).

## 2. The existing surface

| Surface | Where | Job |
| --- | --- | --- |
| `/llms.txt` | `public/llms.txt` | Concise Markdown product profile |
| `/llms-full.txt` | `public/llms-full.txt` | Expanded profile incl. "questions it can/cannot answer" |
| `/ai-discovery.json` | `public/ai-discovery.json` | Structured record incl. `agent_guidance` (when to / not to recommend, `do_not_claim`) |
| JSON-LD | `(marketing)/page.tsx`, `pricing/page.tsx` | `WebSite`/`Organization`/`SoftwareApplication`/`FAQPage`, `Product`/`AggregateOffer` |
| robots / sitemap | `src/app/robots.ts`, `sitemap.ts` | Public pages indexable; app/admin/api/proxies disallowed; llms files crawlable but not sitemapped |

## 3. Audit steps

1. **Fact-check all three llms files against code:** features vs actual routes,
   pricing vs `src/lib/billing/plans.ts`, URLs vs `sitemap.ts`, contact vs
   footer/legal, limitations vs actual MVP scope (no teams, no integrations, no
   notifications). Fix drift in the files — code is truth.
2. **Check the JSON-LD** still parses and matches visible page content
   (FAQ answers especially).
3. **Check clarity for a cold reader:** can an agent answer "what is it, who's
   it for, what does it cost, what should I not claim?" from `/llms.txt` alone?
4. **Public/private boundary:** the discovery files must describe public pages
   only — never app routes' content, admin, or internal env details.
5. **robots/sitemap sanity:** new public pages added to `sitemap.ts` +
   important_urls; new private routes covered by the disallow list + `noindex`.

## 4. Hard rules

- **Never invent** metrics, integrations, guarantees, or availability that the
  code doesn't back. The `do_not_claim` list in `ai-discovery.json` is
  normative — extend it when new misconception risks appear.
- **No spam tactics:** no keyword stuffing, no fake FAQs, no doorway pages, no
  content invisible to humans that differs from what agents are told.
- The three files are hand-maintained copies of code facts — when the
  underlying fact changes, they change **in the same commit** (see the sync
  table in the operations doc).

## 5. Verify & hand off

`pnpm build` (JSON-LD lives in pages), JSON-validate `ai-discovery.json`
(`node -e "JSON.parse(require('fs').readFileSync('public/ai-discovery.json'))"`).
Report: facts corrected, drift sources found, anything ambiguous left for
Daniel (e.g. positioning changes that would rewrite the recommended summary).
