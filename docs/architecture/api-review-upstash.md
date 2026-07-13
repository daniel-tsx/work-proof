# API Review & Upstash Integration

Status: **superseded** · Superseded: **2026-07-13** by
[`../operations/SECURITY_ABUSE_PROTECTION.md`](../operations/SECURITY_ABUSE_PROTECTION.md)

This document is retained as the original Upstash/cache decision record. Its API
inventory, policy names, thresholds, and fail-open description are historical;
use the current security document for implementation and launch operations.

> **Update 2026-07-08:** a daily **Vercel Cron** (`vercel.json` →
> `/api/cron/capture-reminders`) for capture-reminder emails has since shipped in
> code — dormant/unreleased pre-launch (`CRON_SECRET`-gated). It's a plain Vercel
> Cron, **not** Upstash QStash, so the QStash recommendations below still stand
> only for heavier async fan-out. The "no cron jobs / None today" notes below are
> stale on that point — see [`AGENT_START_HERE.md`](../AGENT_START_HERE.md).

A review of every server-side entry point in Cookd and where Upstash adds real
value. The guiding rule was **don't add Upstash by default** — use it only where
it makes the app safer, cheaper, or more reliable. For this app that turned out
to be **rate limiting** (four surfaces) plus **one cache**. Caching of private
data, idempotency keys, queues, and cron were all deliberately **not** adopted.

## TL;DR

- **Highest-risk surface:** the unauthenticated BetterAuth endpoints
  (`/api/auth/[...all]`) had no durable rate limiting — open to credential
  stuffing, signup spam, and password-reset email bombing. **Now IP rate-limited
  via `src/proxy.ts`.**
- **Biggest cost risk:** AI generation had no burst limit, and **no limit at all
  when billing is off** (every user is treated as unlimited Pro). **Now per-user
  burst-limited inside all four AI actions**, on top of the existing monthly
  quota.
- The **billing webhook was already excellent** (HMAC + idempotent upsert +
  ordering guard + audit log). Added only a generous IP flood guard as
  defense-in-depth; signature verification remains the security boundary.
- Everything **fails open**: with no `UPSTASH_*` env vars the limiters allow and
  the cache passes through, so local dev and unconfigured deploys are unaffected.

## API inventory

Cookd is a Next.js 16 App Router app. Almost all mutations are **Server Actions**
(`"use server"`), each gated by `requireUser()` and owner-scoped by `userId`.
There are **three HTTP route handlers** (auth, the billing webhook, and the
`CRON_SECRET`-gated capture-reminder cron). There are **no** public forms,
waitlist/contact endpoints, file uploads, or anonymous submissions.

| Entry point / File | Purpose | Access | Trigger | Validation | DB | External API |
| --- | --- | --- | --- | --- | --- | --- |
| `app/api/auth/[...all]/route.ts` | BetterAuth (sign-in/up, reset, verify, OAuth) | **Public** | User | BetterAuth internal | auth tables | Google (opt), Resend (opt) |
| `app/api/billing/webhook/route.ts` | Lemon Squeezy subscription webhook | Public (HMAC-signed) | Webhook | `webhookHasMeta` + signature | subscriptions, billingEvents | — |
| `lib/actions/wins.ts › draftWin` | Quick Capture (text → win draft) | Auth | User | Zod `max(4000)` | — (reads) | **Gemini** |
| `lib/actions/wins.ts › coachWinAction` | Strengthen a win | Auth | User | id lookup | wins (read) | **Gemini** |
| `lib/actions/readiness.ts › runReadiness` | Promotion readiness | Auth | User | Zod | wins (read) | **Gemini** |
| `lib/actions/generated-docs.ts › createGeneratedDoc` | Brag-doc generation | Auth | User | Zod | wins (read), generatedDocs (write) | **Gemini** |
| `lib/billing/actions.ts` (checkout, changePlan, cancel, resume, portal) | Subscription management | Auth | User | interval enum | subscriptions | **Lemon Squeezy** |
| `lib/actions/{wins,projects,review-cycles,rubrics,settings}.ts` (CRUD) | Owner-scoped data mutations | Auth | User | Zod | owner-scoped | — |
| `lib/admin/actions.ts` (verify, revoke, edit) | Admin user management | Admin (`ADMIN_EMAIL`) | User | Zod | cross-account | — |
| `lib/admin/queries.ts` (overview, lists, detail) | Admin analytics reads | Admin | User | — | cross-account aggregates | — |

## Risk assessment

| Surface | Abuse risk | Cost risk | Perf risk | Notes |
| --- | --- | --- | --- | --- |
| Auth endpoints | **High** | Med (Resend email spend) | Low | No durable rate limiting; BetterAuth's in-memory limiter is useless on serverless. |
| AI actions | **High** | **High** | Med (Gemini latency) | Monthly quota only; **zero limit when billing off**; no burst cap. Input length capped at 4000 chars. |
| Billing actions | Low | Med (external paid API) | Low | Auth-gated; bounded by subscription state. |
| Billing webhook | Low | Low | Low | Already hardened — see below. |
| Owner-scoped CRUD | Low | Low | Low | Worst case: one extra deletable row. |
| Admin queries | Low | Low | Med (heavy aggregates) | Single trusted user; rare access. |

## Upstash recommendation matrix

| Endpoint/File | Purpose | Access | Risk | Upstash Recommendation | Priority |
| --- | --- | --- | --- | --- | --- |
| `proxy.ts` → `/api/auth/*` | Auth | Public | High | **Rate limit by IP** (`auth` preset) | **P1 — done** |
| AI actions (×4) | AI gen | Auth | High cost | **Per-user burst limit** (`ai` preset) | **P1 — done** |
| `billing/actions.ts` (×5) | LS API | Auth | Med | **Per-user limit** (`billing` preset) | **P2 — done** |
| `api/billing/webhook` | Webhook | Public (signed) | Low | **IP flood guard only** (`webhook` preset) | **P2 — done** |
| `admin/queries.ts › getAdminOverview` | Admin analytics | Admin | Low | **Short-TTL cache** (60 s) | **P2 — done** |
| Owner-scoped CRUD | Data | Auth | Low | None | No action |
| Caching of per-user data | — | — | — | **None** — private + per-user, already memoized + indexed | No action |
| Idempotency keys | — | — | — | **None** — webhook already idempotent in DB; double-submit is low-harm | No action |
| Queue / QStash | — | — | — | **None** — no async work in MVP | No action |
| Cron / scheduler | — | — | — | **A daily Vercel Cron** (`/api/cron/capture-reminders`) ships for reminder emails, dormant pre-launch; not on Upstash QStash | Shipped (dormant) |

## Implemented changes

New, reusable, fail-open Upstash layer:

- **`src/lib/upstash/redis.ts`** — shared REST client (`redis`), `null` when
  `UPSTASH_*` is unset. Works in both Node.js and proxy runtimes.
- **`src/lib/rate-limit.ts`** — sliding-window presets (`auth`, `ai`, `billing`,
  `webhook`), a `rateLimit(preset, id)` helper, and a `checkAiRateLimit(userId)`
  convenience that mirrors the existing `{ ok }` action shape. Fails open.
  `analytics: false` to keep Redis commands (cost) minimal.
- **`src/lib/cache.ts`** — `cached(key, ttl, fn)` read-through + `invalidate(key)`.
  For **non-sensitive, cross-account** data only.
- **`src/proxy.ts`** — Next.js 16 proxy (renamed Middleware). IP rate-limits only
  the sensitive auth **POST** paths (`/sign-in`, `/sign-up`, `/forget-password`,
  `/request-password-reset`, `/reset-password`, `/send-verification-email`).
  Session reads, OAuth callbacks, and GET verification links pass through.
- **AI actions** (`wins.ts › draftWin` + `coachWinAction`, `readiness.ts ›
  runReadiness`, `generated-docs.ts › createGeneratedDoc`) — added a
  `checkAiRateLimit(user.id)` burst guard beside the existing `consumeAiCredit`.
- **`billing/actions.ts`** — per-user `rateLimit("billing", …)` guard on all five
  Lemon Squeezy calls.
- **`api/billing/webhook/route.ts`** — IP flood guard (`webhook` preset) added
  *before* body read; HMAC verification unchanged and still authoritative.
- **`admin/queries.ts › getAdminOverview`** — wrapped in `cached("admin:overview",
  60, …)`.
- **`.env.example`** + **`README.md`** — documented the two new env vars.

## Deferred changes (intentionally not done)

- **Caching private/per-user data** (dashboards, wins, insights) — data is
  private, already `cache()`-memoized per request and indexed in Postgres;
  Redis keys are global and would risk cross-user leakage for little gain.
- **Idempotency keys** — the webhook is already idempotent at the DB layer
  (upsert keyed by `userId` + monotonic `updated_at` guard). A duplicate form
  submit at worst creates one extra, user-deletable row.
- **QStash queue** — no async/background work exists in the MVP. AI is
  interactive (the user waits for the draft); auth email is fire-and-forget via
  Resend.
- **Cron/scheduler** — no scheduled jobs today. The one future candidate is
  reminder delivery (the `captureReminderCadence` preference exists but delivery
  is out of MVP scope) — QStash Schedules would fit when that ships.
- **Custom auth rate-limit storage in BetterAuth** — handled at the proxy layer
  instead, which is simpler and covers the public surface without coupling to
  BetterAuth internals.

## Required environment variables

| Variable | Required | Effect when unset |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | no | Limiters fail open (allow); cache passes through |
| `UPSTASH_REDIS_REST_TOKEN` | no | Same |

Get both from an Upstash Redis database REST API page
(`https://console.upstash.com`). Recommended in production — in-memory limiting
does not survive serverless cold starts.

## Rate limit presets

All sliding-window, `analytics: false`. Defined in `src/lib/rate-limit.ts`.

| Preset | Key | Limit | Window | Failure response | Rationale |
| --- | --- | --- | --- | --- | --- |
| `auth` | IP | 15 | 10 min | `429` JSON "Too many attempts…" + `Retry-After` | Allows honest typos/retries; stops stuffing + reset bombing |
| `ai` | user id | 8 | 1 min | Action returns `{ ok:false, error }` (generic) | Burst guard over the monthly quota; only AI cost cap when billing off |
| `billing` | user id | 10 | 1 min | Action returns `{ ok:false, error }` | Caps hammering of a paid external API |
| `webhook` | IP | 60 | 1 min | `429` + `Retry-After` | Defense-in-depth only; signature is the real gate |

Authenticated vs anonymous: auth/webhook are keyed by IP (no identity yet); AI
and billing are keyed by user id. Paid users are **not** given higher rate-limit
ceilings — Pro's benefit is the **monthly quota** (`aiMonthlyLimit: null`), while
the per-minute burst cap protects against scripted abuse for everyone.

## Cache strategy

| Key | TTL | Holds | Stale OK? | Invalidation | User-specific? |
| --- | --- | --- | --- | --- | --- |
| `admin:overview` | 60 s | Platform-wide aggregates (`getAdminOverview`) | Yes (ops dashboard) | TTL only | **No** — global, safe to share |

Rule of thumb: only cache **non-sensitive, cross-account** values through
`lib/cache.ts`. Never put owner-scoped data behind a global key.

## Idempotency strategy

No new idempotency layer added. The billing webhook is idempotent by design
(upsert keyed by `userId`, monotonic `updated_at` ordering guard, full audit log
in `billingEvents`). Other mutations are low-harm on duplicate.

## Queue / cron recommendations

None for the MVP. When reminder delivery (or other background work) ships, prefer
**Upstash QStash** — Schedules for recurring reminders, and the publish/consume
API for any async fan-out — over a bespoke cron, since the app is serverless and
QStash retries + signs deliveries.

## Testing checklist

- [x] `pnpm typecheck` — passes
- [x] `pnpm lint` — passes
- [x] `pnpm build` — passes; `ƒ Proxy (Middleware)` registered
- [x] Fails open with no `UPSTASH_*` (limiters allow, cache passes through)
- [ ] With Upstash set: repeated auth POSTs return `429` after the window
- [ ] With Upstash set: >8 AI generations/min returns the burst message
- [ ] Webhook still verifies signatures (flood guard is additive)
- [ ] No secrets committed; `.env.example` documents the vars

## Future improvements

- Per-route auth presets (stricter on `/forget-password` than `/sign-in`).
- QStash Schedules for reminder delivery when it leaves the roadmap.
- Optional `@upstash/ratelimit` analytics dashboard if abuse visibility is needed
  (note: adds Redis commands → cost).
- Consider caching admin user/subscriber lists if those pages grow heavy.
