# Instant Navigation & Partial Prefetching Review

Status: **current** · Last verified: **2026-08-09** (Next.js 16.3.0)

Decision record for Next.js 16.3 Cache Components, Partial Prefetching, React
Activity state preservation, and Cookd's route-level loading architecture.

## Decision

`cacheComponents` and `partialPrefetching` are enabled together in
`next.config.ts`. A clean production build completes with them enabled and
classifies the authenticated, admin, and auth pages as partially prerendered
(`◐`). Public marketing pages remain static (`○`); route handlers remain
request-time (`ƒ`).

This is a shell-and-streaming adoption, not a private-data caching project:

- No owner-scoped query, session, entitlement, or admin result uses
  `"use cache"` or `"use cache: private"`.
- `(app)` and `(admin)` authorization run inside explicit layout-level
  `<Suspense>` boundaries. The prefetched shell is the neutral `SealLoader`;
  private navigation and account data render only after authorization resolves.
- The only new shared cache is the public marketing footer. It uses
  `"use cache"` with the `days` profile solely for the current year and static
  links.
- Login, logout, and successful password reset use a document navigation. This
  clears route trees that React Activity may retain, so state from one account
  cannot survive an authentication-boundary transition in the same tab.

## Prefetch policy

All `<Link>` instances keep Next's default policy. With Partial Prefetching,
that fetches the reusable static route shell without running the private data
region ahead of navigation.

Cookd deliberately has no `<Link prefetch={true}>` today. Runtime prefetching a
fully dynamic destination would create one server request per visible link.
That is especially harmful for the sidebar and list-to-detail grids, where it
would multiply session and owner-scoped query work for destinations a user may
never open. Add runtime prefetch only for a measured high-value link and verify
its request count in the browser first.

Authentication transitions are intentionally not client-side `<Link>`
navigations after state changes. Full reloads are limited to successful
login/signup, logout, and password reset; ordinary navigation remains instant.

## Suspense and loading boundaries

The app has 13 route-level `loading.tsx` files. They remain useful with Cache
Components: each is the prefetched fallback for its segment and prevents
request-time data from blocking the surrounding shell.

| Surface | Boundary and behavior |
| --- | --- |
| `(app)` | Layout-level auth boundary shows a full-height archive loader before the private sidebar/header can render. |
| `(admin)` | Layout-level admin boundary shows a neutral verification loader before any admin navigation or cross-account data can render. |
| `/dashboard` | Mirrors the ledger band and content grid. |
| `/wins`, `/goals`, `/learning` | List-specific filter/card skeletons; their child routes inherit the boundary, so the fallback stays intentionally neutral enough for create/detail/edit navigation. |
| `/insights` | Real static page header plus chart skeletons. |
| `/brag-docs` | Real static page header/action plus document skeletons; detail and create routes have their own loading files. |
| `/reflect`, `/settings`, `/billing` | Surface-specific skeletons; billing data remains request-time and entitlement-sensitive. |
| `(auth)` | Auth layout plus a seal loader while session-dependent redirects resolve. |

No additional nested Suspense boundary was added solely to increase boundary
count. The production build is the blocking-prerender audit: it fails when a
request-time value is outside an appropriate boundary.

## React Activity state

Cache Components can retain recently visited route trees and their client state.
That is valuable for back navigation, but successful create flows must not
restore already-submitted drafts. The create forms for wins, projects, review
cycles, goals, learning entries, and rubrics reset after a successful mutation.
Bulk capture and backfill reset their saved rows before navigating away. Edit
forms keep their saved values because revisiting an edit screen with the last
persisted values is not a duplicate-submission hazard.

React Activity retains at most a small recent route set; it is a UX cache, not
an authorization cache. Server pages and actions continue to enforce
`requireUser()`/`requireAdmin()` and owner-scoped mutations independently.

## Route-handler migration

Cache Components rejects legacy route-segment `runtime` and `dynamic` exports.
The billing webhook and reminder cron no longer declare them:

- The project-wide default is Node, which the webhook requires for
  `node:crypto`.
- `POST` webhook handlers are request-time by definition.
- The cron reads the `Authorization` request header, so its `GET` remains
  request-time.

Removing those exports does not cache either endpoint and does not weaken HMAC
or bearer-secret validation.

## Verification and future changes

The adoption is acceptable only while all of these stay true:

1. `pnpm build` completes with `cacheComponents` and `partialPrefetching`
   enabled and private routes remain partially prerendered, not fully static.
2. No private/session/entitlement query gains `"use cache"` without a separate
   ownership and invalidation review.
3. Authentication state changes continue to clear Activity-preserved trees.
4. Any new `prefetch={true}` is justified by measured navigation benefit and a
   bounded request fan-out.
5. New request-time reads are placed behind an intentional Suspense/loading
   boundary rather than suppressed with legacy `dynamic` flags.

Use the version-matched guides in
`node_modules/next/dist/docs/01-app/02-guides/` (`instant-navigation.md`,
`adopting-partial-prefetching.md`, `migrating-to-cache-components.md`) before
changing this policy.
