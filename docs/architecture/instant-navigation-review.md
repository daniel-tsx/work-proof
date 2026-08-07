# Instant Navigation & Partial Prefetching Review

Status: **current** · Last verified: **2026-08-07** (Next.js 16.3.0)

Decision record for Next.js 16.3's Instant Navigations suite — Cache Components,
Partial Prefetching, runtime prefetching — evaluated route by route against
Cookd's actual App Router tree.

**Verdict: do not enable `cacheComponents` / `partialPrefetching` yet.** Adopt
the parts of the loading architecture that are independent of those flags.
Reasons in [§3](#3-why-the-flags-stay-off); the adoption trigger is in [§6](#6-when-to-revisit).

## 1. Route matrix

Every `(app)` route builds as `ƒ` (dynamic). All of them sit under
`(app)/layout.tsx`, which awaits `getSession()` and redirects to `/login`.
"Persistent shell" below means that layout: sidebar, header, theme toggle,
verify-email banner — it does not remount on navigation between app routes.

| Route | Current loading behavior | Immediate shell | Streamed regions | Prefetch strategy | Block reason |
| --- | --- | --- | --- | --- | --- |
| `/dashboard` | `dashboard/loading.tsx` — mirrors ledger band + content grid | Persistent shell only | Whole body; header title is `Welcome back, {firstName}` | Default (sidebar link) | Header is user data |
| `/capture` | `(app)/loading.tsx` generic | Persistent shell only | None — no DB reads, returns immediately | Default | — |
| `/wins` | `wins/loading.tsx` — filter bar + month section + card grid | Persistent shell only | Filter options + results (4 parallel queries) | Default | Header eyebrow is a live count |
| `/wins/[id]`, `/wins/new`, `/wins/[id]/edit`, `/wins/backfill`, `/wins/quick` | Inherit `wins/loading.tsx` | Persistent shell only | Whole body | Default | Parent boundary is shared — see §4 |
| `/projects`, `/projects/*` | `(app)/loading.tsx` generic | Persistent shell only | Whole body | Default | — |
| `/review-cycles`, `/review-cycles/*` | `(app)/loading.tsx` generic | Persistent shell only | Whole body | Default | — |
| `/goals` | `goals/loading.tsx` — card grid | Persistent shell only | Whole body | Default | Shared with `/goals/*` — see §4 |
| `/goals/[id]`, `/goals/new`, `/goals/[id]/edit` | Inherit `goals/loading.tsx` | Persistent shell only | Whole body | Default | Parent boundary is shared |
| `/learning` | `learning/loading.tsx` — card grid | Persistent shell only | Whole body | Default | Shared with `/learning/*` — see §4 |
| `/learning/[id]`, `/learning/new`, `/learning/[id]/edit` | Inherit `learning/loading.tsx` | Persistent shell only | Whole body | Default | Parent boundary is shared |
| **`/insights`** | `insights/loading.tsx` — **real header** + chart skeletons | **Shell + page header** | Ledger band, trend chart, chart grid | Default | — |
| `/prep` | `(app)/loading.tsx` generic | Persistent shell only | Whole body (`searchParams`-driven) | Default | — |
| `/rubrics`, `/rubrics/*` | `(app)/loading.tsx` generic | Persistent shell only | Whole body | Default | — |
| **`/brag-docs`** | `brag-docs/loading.tsx` — **real header** + card grid | **Shell + page header + Generate action** | Document list | Default | — |
| `/brag-docs/[id]` | own `loading.tsx` | Persistent shell only | Whole body | Default | Title is the document's own name |
| `/brag-docs/new` | own `loading.tsx` | Persistent shell only | Whole body | Default | — |
| `/reflect` | `reflect/loading.tsx` | Persistent shell only | Whole body | Default | — |
| `/settings`, `/billing` | own `loading.tsx` | Persistent shell only | Whole body | Default | Billing state is entitlement-sensitive |
| `/admin/*` | none | none | Whole body | Default | **Authorization** — admin check must resolve first |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | `(auth)/loading.tsx` | Auth layout | Whole body | Default | **Authentication** — never show app UI early |
| `(marketing)` — `/`, `/pricing`, `/privacy`, `/terms`, `/refund-policy` | Static (`○`) | Entire page | None | Default | — |

## 2. What changed

Two routes now render their **real** page header inside `loading.tsx` instead of
a `PageHeaderSkeleton`:

- `/insights` → `InsightsPageHeader` (`src/components/insights/page-header.tsx`)
- `/brag-docs` → `BragDocsPageHeader` (`src/components/brag-docs/page-header.tsx`)

Each header is shared by `page.tsx` and `loading.tsx`, so there is one source of
truth and no duplicated markup. Nothing in either header depends on user data,
so the destination — and the Generate action on `/brag-docs` — is legible and
clickable before any query resolves, with no layout shift when content lands.

The region skeletons below the header were left exactly as they were. They
already mirror the real layout, which is the house standard.

## 3. Why the flags stay off

`partialPrefetching` **requires** `cacheComponents`; without it `next dev` and
`next build` throw at config validation. So the question isn't "should we
prefetch more", it's "should this upgrade also migrate the app to Cache
Components". No, for four concrete reasons:

1. **Nothing here is cacheable without a session.** Every `(app)` route is
   per-user, auth-gated, and DB-backed. There is no shared static content to put
   in an App Shell — every shell would be session-scoped, so the payoff is much
   smaller than for a content site, and the correctness burden much larger.
2. **The data is private career records.** Client-cached shells for
   authorization-sensitive, per-user data need an isolation and invalidation
   model reviewed on its own merits, not folded into a framework upgrade.
   `AGENTS.md` §5 treats widening data exposure as a deliberate decision.
3. **Prefetching would multiply authorization work.** Eleven sidebar links are
   in the viewport on every app screen. Today they prefetch `loading.tsx` only.
   Shell prefetching would run each route's session lookup and, for cached
   regions, its queries — on hover and viewport entry, for routes the user never
   opens.
4. **There is no measured problem.** Cookd is pre-launch with effectively no
   traffic. Cache Components is a semantics migration with its own migration
   guide; it earns its risk when there are real navigation timings to improve.

Runtime prefetch (`<Link prefetch={true}>`) was also considered and rejected
independently: it is a no-op without `partialPrefetching`, and the destinations
that would benefit (list → detail rows) are exactly the ones where per-row
prefetch would fan out one query set per visible row.

## 4. The shared-boundary constraint

`/wins`, `/goals`, and `/learning` each own a `loading.tsx` that also covers
their `new`, `[id]`, and `[id]/edit` children, because those children have no
loading file of their own. Putting the index route's real header into those
files would flash the **wrong** heading — "Goals" while opening "New goal".

That is why the change in §2 is limited to `/insights` (no children) and
`/brag-docs` (children have their own loading files). Extending it would mean
either adding per-child loading files or moving each index into a `(index)`
route group — a route-tree change that does not belong in an upgrade.

## 5. Known follow-up: `/wins`

`/wins` is the one route where the current structure has a real cost, and it is
worth doing on its own:

```
const user = await requireUser();
const sp = await searchParams;
const [wins, projects, cycles, skills] = await Promise.all([...]);
```

`listProjectOptions`, `listReviewCycleOptions`, and `getUsedSkills` populate the
filter bar and are **independent of `searchParams`** — but because everything is
awaited before the first render, changing a filter tears down and rebuilds the
entire page through `loading.tsx`.

Restructuring so the filter bar and the results grid sit behind separate
`<Suspense>` boundaries would keep the header and filter controls on screen
while only the results region shows a pending state. That needs a decision about
the header's live entry-count eyebrow (stream it, or drop it from the header),
which is a product/design call, not a mechanical one.

## 6. When to revisit

Revisit Cache Components and Partial Prefetching when **any** of these is true:

- Real users report slow navigation, or Instant Insights in `next dev` flags a
  route (the DevTools panel surfaces these automatically on 16.3).
- The app grows genuinely shared, non-personal content worth a real App Shell.
- Cache Components stops being opt-in — Vercel has said these behaviors become
  the default in a future major, which is the point to plan the migration
  deliberately rather than react to it.

At that point, follow `node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md`
and `adopting-partial-prefetching.md` (version-matched, bundled with the
installed Next.js), and re-derive the matrix in §1 first.
