# Cloudflare Adoption Review

Status: **superseded** · Superseded: **2026-07-13** by
[`../operations/SECURITY_ABUSE_PROTECTION.md`](../operations/SECURITY_ABUSE_PROTECTION.md)

This review remains useful as the original DNS/R2 decision record. Its deferred
Turnstile plan and claim that Vercel preserves an upstream proxy's client IP are
historical. Turnstile now protects signup/reset requests, and Vercel documents
that it overwrites upstream `X-Forwarded-For` unless Enterprise Trusted Proxy is
enabled. Use the current security document before changing proxy/WAF settings.

> **Update 2026-07-08:** `vercel.json` and a daily **Vercel Cron** for
> capture-reminder emails have since shipped (dormant/unreleased pre-launch,
> `CRON_SECRET`-gated). Notes below that say "no `vercel.json`" or treat reminder
> delivery / cron as purely future are superseded on that point; QStash remains
> the recommendation only for heavier async fan-out, not this simple cron.
>
> **Update 2026-07-12:** the AI layer migrated to direct OpenAI Responses API
> calls with privacy-safe PostHog operations metadata. The product decision is
> **not to use an AI gateway**; older optional-gateway notes are superseded.

A practical review of whether — and where — Cloudflare services add real value to
Cookd. The guiding rule, same as the [Upstash review](api-review-upstash.md), is
**don't adopt a service just because it exists.** Cloudflare should *support* the
current architecture (Vercel + Neon + Sentry/PostHog/Vercel Analytics), not
replace any of it.

## TL;DR

- **Cookd is a private, almost entirely authenticated single-user app.** There
  are **no public forms**, **no file uploads/storage**, **no anonymous AI
  endpoints**, and only **two** public HTTP routes (BetterAuth + the
  signature-verified billing webhook). This drastically shrinks Cloudflare's
  useful surface.
- **Recommended now (free, low-risk): Cloudflare DNS** for `cookd.work` in
  **DNS-only mode** — DNS management, DNSSEC, and email-auth records
  (SPF/DKIM/DMARC) for Resend. Vercel keeps doing hosting, SSL, edge, and DDoS.
- **Useful later, conditional:** **R2** (only when storage is actually needed)
  and **Turnstile** (only if signup/login abuse appears or public signup is opened
  wide). **Cloudflare proxy + WAF/Bot Fight** only if you accept the
  proxy-in-front-of-Vercel complexity and want more than Vercel's own firewall.
- **Avoid for this project:** Pages, D1, Workers-for-core-backend, KV/Durable
  Objects for app data, Cloudflare Web Analytics, Zaraz, Stream, AI Gateway,
  Workers AI.
  They duplicate or fight what's already in place.
- **No code changes were made.** Storage and public forms don't exist yet, so an
  R2 helper or Turnstile helper would be speculative. Drop-in code sketches live
  in this doc for when the triggering need arrives.

---

## 1. Current architecture summary

| Layer | Current truth | Source |
| --- | --- | --- |
| Hosting / runtime | **Vercel** (`vercel.json` present — one daily Cron for capture reminders, dormant pre-launch). Standard Next.js 16 Node runtime; the request-time webhook and cron use the project default because Cache Components forbids route-level runtime overrides. No edge-specific code. | `next.config.ts`, `vercel.json` |
| Frontend | **Next.js 16** App Router, React 19, Server Components, TypeScript, Tailwind v4 + shadcn/base-ui | `package.json`, `src/app/**` |
| Backend / API | Almost all mutations are **Server Actions** (`"use server"`, `requireUser()`-gated, owner-scoped). **Three HTTP route handlers**: `api/auth/[...all]`, `api/billing/webhook`, and the `CRON_SECRET`-gated `api/cron/capture-reminders`. | `src/lib/actions/**`, `src/app/api/**` |
| Database | **Neon PostgreSQL** via `postgres` (postgres-js) + Drizzle ORM; pooled connection, `prepare:false` for pgbouncer; btree indexes on owner-scoping columns | `src/db/index.ts` |
| Storage | **None.** No object storage, no uploads. Only binary asset is the optional `public/models/seal.glb`, served as a static asset. | `deployment.html#storage` |
| Auth | **BetterAuth** email/password + reset + verification + env-gated Google | `src/lib/auth.ts` |
| Analytics / tracking | **Vercel Analytics + Speed Insights**, **PostHog** (product events, `/ingest` reverse proxy) | `next.config.ts`, `src/lib/observability/**` |
| Logging / errors | **Sentry** (errors + tracing, `/monitoring` tunnel) | `next.config.ts`, `src/instrumentation*.ts` |
| AI provider | **OpenAI Responses API** (direct through Vercel AI SDK), **server-side only**, inside auth-gated Server Actions; Luna/Terra routing, Google rollback, deterministic fallback | `src/lib/ai/**` |
| Rate limiting | **Upstash** (optional, fail-open): auth (IP), AI (user), billing (user), webhook (IP) | `src/lib/rate-limit.ts`, `src/proxy.ts` |
| Caching | Upstash 60s cache for **admin overview only**; per-request React `cache()`; Postgres indexes. No private-data caching. | `src/lib/cache.ts` |
| Billing | **Lemon Squeezy** (optional), HMAC-verified idempotent webhook | `src/lib/billing/**` |
| Email | **Resend** (optional) for auth mail; console fallback | `src/lib/email.ts` |
| Security headers | 4 baseline headers (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`). **No CSP.** | `next.config.ts` |

**Already covered, needs no Cloudflare:**

- **DDoS / edge / SSL / global CDN for the app** → Vercel.
- **Rate limiting** (auth, AI burst, billing, webhook flood) → Upstash, already
  implemented and fail-open.
- **Errors / tracing** → Sentry. **Product analytics** → PostHog. **Traffic +
  Web Vitals** → Vercel Analytics.
- **AI cost control** → Lemon Squeezy monthly quota + Upstash per-user burst cap.
- **Webhook security** → HMAC signature + idempotent upsert + ordering guard.
- **Relational data** → Neon (source of truth).

---

## 2. Cloudflare fit analysis

| Product | Verdict | Why |
| --- | --- | --- |
| **DNS** | **Recommended now** | Free, low-risk DNS management for `cookd.work`, DNSSEC, and email-auth records for Resend. Works fine **DNS-only** in front of Vercel. |
| **CDN / Cache rules** | **Useful later (low value)** | Only the marketing pages (`/`, `/example`) are public+static and Vercel's CDN already caches them well. Requires proxied mode. Marginal. |
| **WAF / security rules** | **Useful later (conditional)** | Needs proxied mode. Vercel already has a firewall; the app is behind auth + Upstash. Real value only after meaningful public traffic. |
| **Bot Fight Mode** | **Useful later** | Free, but proxied-only. Reasonable once proxied; low urgency for a private app. |
| **Turnstile** | **Useful later (narrow)** | The only candidate surfaces are signup/login/password-reset — already IP rate-limited by Upstash. Add if abuse appears. |
| **R2** | **Useful later** | No storage need today. **The chosen storage if/when uploads, avatars, or server-stored exports arrive.** Plan in §6. |
| **Images** | **Not needed** | No user images/avatars today. Revisit only if avatars/user uploads ship (could pair with R2). |
| **Workers** | **Not needed now / Avoid for core** | No clear edge use case. Auth + AI must stay in the app runtime (Node, billing/secrets, Neon). |
| **Workers KV** | **Avoid for app data** | Neon is the source of truth; Upstash already covers the one global cache. Eventually-consistent global KV adds nothing here. |
| **Durable Objects** | **Not needed** | No realtime/collab/presence/WebSocket/multiplayer state in the product. |
| **Queues** | **Not needed now** | Capture-reminder emails ship on a simple **Vercel Cron** (dormant pre-launch), not a queue. If heavier async fan-out ships later, Upstash QStash is the chosen path (see Upstash review). |
| **D1** | **Avoid** | Database is Neon Postgres. Don't split the source of truth. |
| **Pages** | **Avoid** | Hosting is Vercel. No reason to introduce a second host. |
| **Zaraz** | **Not needed** | Only PostHog + Sentry + Vercel scripts, already managed in-app (PostHog via `/ingest`, Sentry via `/monitoring`). No tag-manager problem to solve. |
| **Web Analytics** | **Not needed** | Vercel Analytics + PostHog already cover traffic and product analytics. Don't triple-count. |
| **Stream** | **Not needed** | No video. |
| **Rate Limiting (CF)** | **Not needed (duplicate)** | Upstash already rate-limits all four risk surfaces, fail-open, serverless-safe. CF rate limiting would only make sense if you proxy and want an *edge* pre-filter before requests hit Vercel. |
| **Rules (Redirect/Transform)** | **Useful now (small)** | If using CF DNS+proxy: a www↔apex redirect rule and "Always Use HTTPS". Otherwise handle www/non-www at Vercel. |
| **Access** | **Optional (nice-to-have)** | Could put **Cloudflare Access** in front of `/admin` as defense-in-depth, but `/admin` is already gated by `ADMIN_EMAIL` (404 for everyone else) and requires proxied mode. Low urgency. |
| **AI Gateway** | **Useful later (optional)** | Low-effort (base-URL change). Adds per-request AI logging, latency/cost analytics, and a kill-switch. Caching is near-useless here (every prompt is unique, grounded user data). |
| **Workers AI** | **Not needed** | Gemini is the provider; no small/edge AI task that benefits from on-edge inference. |

---

## 3. Recommended Cloudflare services (detail)

### A. Cloudflare DNS — **recommended now**

Manage `cookd.work` DNS at Cloudflare in **DNS-only ("grey cloud") mode**. This
is the single clearly-worthwhile adoption today: free, reversible, and it
improves email deliverability and DNS hygiene without touching hosting.

- **App records (point at Vercel):**
  - Apex `cookd.work` → Vercel. Cloudflare supports CNAME flattening at the apex,
    or use the A record Vercel gives you (`76.76.21.21` historically — **use
    whatever the Vercel dashboard shows for your project**).
  - `www` → `CNAME cname.vercel-dns.com` (or per Vercel's instructions).
  - Keep these **DNS-only (grey cloud)** so Vercel terminates TLS and serves
    directly. See §9 for why proxying is *not* recommended by default.
- **Email-auth records (for Resend):** add **SPF**, **DKIM**, and a **DMARC**
  record per Resend's domain setup so password-reset / verification mail isn't
  spam-filtered. (Today `EMAIL_FROM` defaults to the Resend sandbox; these matter
  once you send from `@cookd.work`.)
- **Domain security:** enable **DNSSEC**.
- **www vs apex:** pick one canonical host (recommend apex `cookd.work`) and
  301-redirect the other. Easiest at Vercel; or a Cloudflare Redirect Rule if you
  later proxy.

### B. Cloudflare WAF / security rules — **useful later, conditional**

WAF, managed rules, and rate-limiting rules **only work in proxied mode**. Before
enabling, weigh that:

- Vercel already provides a platform firewall + DDoS mitigation.
- The app is almost entirely behind auth, and Upstash already rate-limits the
  public auth endpoints and the webhook.

So WAF is **not P0**. If you do proxy later, a sensible minimal ruleset is in §8
(challenge auth POST bursts, protect `/admin`, block obvious scanner paths). Keep
it conservative — never block real users, and never treat WAF as a substitute for
the app's own auth/validation.

### C. Cloudflare Turnstile — **useful later, narrow**

Cookd has **no public/contact/waitlist forms** — marketing CTAs just link to
`/signup`. The only abuse-prone unauthenticated actions are the **auth forms**
(sign-up, sign-in, password-reset), and those are already IP rate-limited by
Upstash. So Turnstile is a *defense-in-depth* add, not a launch blocker.

Adopt it when: you open signups broadly and see automated signup/credential-
stuffing abuse that rate limiting alone doesn't absorb. Plan + code sketch in §7.

### D. Cloudflare R2 — **useful later (the chosen storage)**

No storage is needed today (brag-doc PDF export is client-side; no avatars, no
uploads). R2 is the **designated storage** the moment a real need appears —
likely first: **profile avatars**, then possibly **server-stored brag-doc
exports** or **capture-source attachments**. Full plan + drop-in helper in §6.

### E. Cloudflare Cache Rules — **useful later, low value**

Only `/` and `/example` are public and static, and **Vercel already caches them**
on its CDN. Cloudflare caching requires proxied mode and risks fighting Vercel's
cache headers. Don't add unless real traffic shows Vercel's caching is
insufficient — unlikely for this app.

### F. Cloudflare Workers — **not needed now**

No edge use case justifies Workers. Core flows (auth, AI, billing) need the app
runtime (Node, secrets, Neon, `node:crypto`). Revisit only for a genuine edge
pre-filter (e.g. dropping known-bad traffic before Vercel) once traffic warrants
— and even then, Vercel's middleware/proxy covers most of it.

### G. Queues / Durable Objects / KV — **not needed**

- **Queues:** no async/background work in the MVP. If reminder *delivery* ships,
  the Upstash review already names **QStash** as the path (the app is already on
  Upstash). Don't introduce a second queue system.
- **Durable Objects:** no realtime/collab/presence. Avoid.
- **KV:** Neon is the source of truth; the one global cache is on Upstash. Don't
  scatter caches across two providers.

### H. AI Gateway / Workers AI — **do not adopt**

The AI layer is server-side and auth-gated, with billing quotas, Upstash burst
limits, bounded provider calls, and privacy-safe feature/model/token/latency
metadata on existing PostHog events. Direct provider selection already gives a
one-variable Google rollback. A gateway would add another processor for private
career content without a current product need, and response caching would be
near-useless because prompts are unique per user. **Workers AI** is not relevant.

---

## 4. What NOT to use (and why)

| Service | Why not |
| --- | --- |
| **Cloudflare Pages** | Hosting is Vercel. A second host adds deploy complexity for zero gain. |
| **Cloudflare D1** | Database is Neon Postgres — the source of truth. Don't split it. |
| **Cloudflare Web Analytics** | Vercel Analytics + PostHog already cover traffic + product analytics. |
| **Cloudflare Zaraz** | No third-party script-management problem; PostHog/Sentry are already self-proxied in-app. |
| **Workers for core backend** | Auth/AI/billing need the app runtime, secrets, Neon, and `node:crypto`. No edge requirement. |
| **KV / Durable Objects for app data** | Neon is authoritative; eventual consistency would corrupt owner-scoped guarantees. |
| **Cloudflare Stream / Images (today)** | No video; no user images yet. (Images may pair with R2 later if avatars ship.) |
| **Cloudflare Rate Limiting (rules)** | Duplicates the existing Upstash limiters. |
| **Full proxy mode by default** | Adds SSL-mode, IP-header, caching, and preview-deploy complexity in front of Vercel. Only worth it for specific WAF/bot needs (§9). |

---

## 5. API & security review

Cookd's public attack surface is tiny: two HTTP routes plus the auth forms.
Everything else is an auth-gated, owner-scoped Server Action.

| Endpoint / File | Purpose | Risk | Cloudflare recommendation | Priority |
| --- | --- | --- | --- | --- |
| `api/auth/[...all]` (sign-in/up, reset, verify) | Public auth | High (stuffing, signup spam, reset bombing) | **Already Upstash IP-limited** (`src/proxy.ts`). Optional: Turnstile on signup; CF WAF challenge if proxied. | P2 (Turnstile) / else No action |
| `api/billing/webhook` | LS webhook | Low (HMAC-gated) | **Already hardened** (HMAC + idempotent + Upstash flood guard). No Cloudflare needed. | No action |
| AI Server Actions (capture, coaching, readiness, documents, goal/learning coach) | OpenAI generation | High cost | **Already** auth-gated + atomic billing quota + Upstash burst + safe operations telemetry. Direct provider calls; no gateway. | No Cloudflare action |
| Billing Server Actions ×5 | LS API calls | Med | Already auth-gated + Upstash per-user limit. | No action |
| Owner-scoped CRUD actions (wins/projects/cycles/rubrics/settings) | Data mutations | Low | Handle in app (already owner-scoped). | No action |
| `/admin/**` (+ admin actions/queries) | Internal dashboard | Med | Already `ADMIN_EMAIL`-gated (404 otherwise). Optional: Cloudflare Access as defense-in-depth **if proxied**. | P2 (optional) |
| `/`, `/example` (marketing) | Public static | Low | Vercel CDN already caches. CF cache only if proxied + needed. | No action |
| Public forms / uploads / anonymous AI | — | — | **None exist.** No Turnstile/R2/Worker target today. | No action |

**Key takeaway:** there is **no P0/P1 Cloudflare action** on any endpoint. The
existing Vercel + Upstash + app-level controls already cover the real risks.

---

## 6. Storage / R2 plan (deferred until storage is needed)

No storage exists today. This is the ready-to-use plan for the first real need
(most likely **profile avatars**).

**What would be stored (when it arrives):** profile avatars; possibly
server-stored brag-doc exports; possibly capture-source attachments.

**Buckets:**

| Bucket | Access | Holds |
| --- | --- | --- |
| `cookd-public` | Public (via custom domain, e.g. `cdn.cookd.work`) | Avatars and other non-sensitive, shareable assets |
| `cookd-private` | Private (signed URLs only) | User documents/exports — anything owner-scoped |

**Path convention:** `{userId}/{entity}/{uuid}.{ext}` — e.g.
`u_123/avatars/9f3a….webp`. Always prefix with `userId` so access checks and
lifecycle rules are simple and a listing can't cross users.

**Upload flow (presigned PUT, keeps bytes off the app server):**
1. Client calls an auth-gated Server Action with `{ filename, contentType, size }`.
2. Server validates: `requireUser()`, MIME allowlist, size cap, then generates a
   short-lived presigned PUT URL (S3-compatible) scoped to `{userId}/…`.
3. Client uploads directly to R2; on success, stores the object key on the row.

**Download/access flow:**
- Public bucket → serve via custom-domain URL.
- Private bucket → server issues a short-lived presigned GET only after an
  owner-scoped check (`row.userId === user.id`).

**Validation / limits (enforce server-side):** MIME allowlist (e.g.
`image/png`, `image/jpeg`, `image/webp` for avatars); size cap (e.g. 5 MB
avatars); randomized object names (never trust client filenames); reject on
mismatch.

**Lifecycle:** on row delete, best-effort delete the object; optional R2
lifecycle rule to expire `cookd-private` temp exports after N days.

**CORS:** set R2 CORS to allow PUT from the app origin(s) only.

**Drop-in helper (add only when storage ships — uses S3-compatible API):**

```ts
// src/lib/storage/r2.ts  (NOT created yet — speculative until storage is needed)
import { S3Client } from "@aws-sdk/client-s3";

const endpoint = process.env.CLOUDFLARE_R2_ENDPOINT;
export const r2 =
  endpoint && process.env.CLOUDFLARE_R2_ACCESS_KEY_ID
    ? new S3Client({
        region: "auto",
        endpoint,
        credentials: {
          accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
          secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
        },
      })
    : null; // fail-soft, matching the app's optional-integration pattern
```

This mirrors the project convention (optional integration, `null` when unset).
Add `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` **only at that point**.

---

## 7. Turnstile plan (deferred until abuse appears)

Only the **auth forms** qualify (no other public forms exist), and they're
already Upstash IP rate-limited. Adopt Turnstile if signup/credential-stuffing
abuse shows up or you launch open signups.

- **Where:** signup form first (highest abuse value); optionally login and
  forgot-password.
- **Mode:** **Managed/invisible** — only challenges suspicious sessions, so honest
  users see nothing. Don't show an interactive widget on every interaction.
- **Server verification:** verify the token in the BetterAuth flow **before**
  creating the account / sending reset mail (a small server helper called from
  the auth path). Pair it with the existing Upstash limit, don't replace it.
- **UX / failure:** on missing/invalid token, reject with a friendly "Please
  retry" message; never silently pass. Keep it env-flagged so it's a no-op
  without keys (same pattern as Upstash/Sentry/PostHog).
- **Testing:** Cloudflare publishes always-pass / always-fail **test keys** — use
  the always-pass key in dev/CI so flows aren't blocked.

**Verification helper (add only when adopted):**

```ts
// src/lib/security/turnstile.ts  (NOT created yet — speculative until needed)
export async function verifyTurnstile(token: string | null, ip?: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;          // fail-open when unconfigured (optional integration)
  if (!token) return false;
  const res = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token, ...(ip && { remoteip: ip }) }),
    },
  );
  const data = (await res.json()) as { success: boolean };
  return data.success;
}
```

---

## 8. WAF / rules plan (only if you enable Cloudflare proxy)

These apply **only in proxied mode** (§9). Keep them conservative.

- **Always Use HTTPS** + **HSTS** (Cloudflare already, in addition to Vercel).
- **www↔apex redirect** (Redirect Rule) if not handled at Vercel.
- **Managed WAF ruleset** (Cloudflare's OWASP/managed rules) in *log/challenge*
  mode first, then enforce.
- **Bot Fight Mode** on (free).
- **Challenge** (not block) burst POSTs to `/api/auth/*` — defense-in-depth over
  Upstash. Tune so honest retries pass.
- **Block obvious scanner paths** (`/wp-admin`, `/.env`, `/.git`, `phpMyAdmin`,
  etc.) — pure noise, safe to block.
- **Optional:** put `/admin*` behind **Cloudflare Access** (email OTP) as a second
  gate over the existing `ADMIN_EMAIL` check.

Guardrails: do **not** add aggressive country/ASN blocks without evidence; do
**not** rely on WAF for authorization (app-level auth stays authoritative); never
put secrets in rules.

---

## 9. Vercel compatibility

**Recommendation: use Cloudflare DNS in DNS-only ("grey cloud") mode.** Proxy
(orange cloud) only if you deliberately want CF WAF/Bot Fight/cache and accept
the tradeoffs below.

- **DNS-only (recommended):** Cloudflare resolves DNS; Vercel terminates TLS and
  serves directly. You get DNS management, DNSSEC, and email records with **zero**
  impact on Vercel's SSL, caching, analytics, or preview deploys.
- **If you proxy (orange cloud):**
  - **SSL/TLS mode must be "Full (strict)"** — Vercel presents a valid cert.
    Never use "Flexible" (causes redirect loops / insecure origin hops).
  - **Caching can conflict** with Vercel's `Cache-Control`. Start with cache
    rules off / "respect origin" to avoid serving stale or private responses.
  - **IP detection:** Vercel sees Cloudflare IPs unless you read
    `CF-Connecting-IP`. **Good news — the app is already proxy-safe:**
    `clientIp()` in `src/lib/rate-limit.ts` reads the first `x-forwarded-for`
    entry, which remains the real client IP in both DNS-only and proxied modes.
    No code change required. (If you want the canonical value under proxy, you
    *could* prefer `CF-Connecting-IP`, but it isn't necessary.)
  - **Preview deployments** (`*.vercel.app`) are **not** behind Cloudflare —
    they bypass any CF rules. Don't assume WAF/rate-limit rules protect previews.
  - **Webhook body integrity:** the LS webhook needs the **raw body** for HMAC.
    Cloudflare proxy doesn't mutate POST bodies, so this is safe — but it's one
    more hop to remember when debugging a 401.

**Is proxy worth it for this project?** Not yet. Vercel's own edge + firewall +
DDoS, plus Upstash rate limiting and an auth-walled app, already cover the real
risks. Revisit proxy only if you need Cloudflare-specific WAF/bot features.

---

## 10. Neon compatibility

- **Neon stays the single source of truth.** No D1, no KV/R2 for relational or
  owner-scoped data.
- Cloudflare touches Neon **not at all** — it would only ever sit in front of the
  app (DNS/proxy/storage), never between the app and the database.
- Keep using the **pooled** Neon connection (`prepare:false`); nothing here
  changes that.
- No Cloudflare caching strategy should cache **private/per-user** data. The one
  Upstash cache (`admin:overview`) is cross-account and safe; keep that boundary.

---

## 11. Observability compatibility

Keep the current stack — Cloudflare adds nothing here unless you proxy:

- **Sentry** → errors + tracing. Keep.
- **PostHog** → product analytics/events. Keep.
- **Vercel Analytics + Speed Insights** → traffic + Web Vitals. Keep.
- **Do not** add **Cloudflare Web Analytics** (duplicates Vercel/PostHog).
- **Only** if you enable Cloudflare proxy, its dashboard gives *network/security*
  insight (WAF hits, bot scores, edge traffic) that the app-level tools don't —
  that's complementary, not a replacement. Logpush is a scale-only concern.

---

## 12. AI feature review

The AI surface is **server-side and fully auth-gated** — there is no anonymous AI
endpoint to protect, which removes the usual Cloudflare AI rationale.

**What Cloudflare could help with:**
- **AI Gateway** (optional, low-effort): per-request logging, latency/cost
  analytics, provider kill-switch. See §3H. Caching is near-useless (unique
  per-user prompts).

**What is already handled and stays app-level (do not move to Cloudflare):**
- User authorization (`requireUser()`), quotas/entitlements (billing), the
  Upstash per-user burst cap, prompt construction/grounding, token/cost via the
  billing quota, provider isolation in `src/lib/ai/provider.ts`, and the
  deterministic fallback.

**Not applicable:** bot protection on public AI routes (none exist), Turnstile on
AI forms (AI is behind auth), R2 for generated files (exports are client-side
today), Queues for long generations (AI is interactive — the user waits).

---

## 13. Implementation plan (phased)

**Phase 1 — now (highest value / lowest risk):**
- Move `cookd.work` DNS to Cloudflare, **DNS-only mode**, records pointing at
  Vercel (apex + www).
- Enable **DNSSEC**.
- Add **SPF / DKIM / DMARC** for Resend (once sending from `@cookd.work`).
- Choose canonical host (apex) and 301-redirect the other (at Vercel).
- *(This doc is the Phase-1 documentation deliverable.)*

**Phase 2 — after initial traffic / if triggers fire:**
- **R2** when the first storage need lands (likely avatars) — implement §6.
- **Turnstile** on signup if abuse appears — implement §7.
- **AI Gateway** if per-request AI spend visibility is wanted — §3H (base-URL).
- Consider enabling **Cloudflare proxy + Bot Fight Mode + managed WAF** (§8) if
  you want more than Vercel's firewall; start rules in log/challenge mode.

**Phase 3 — scale / advanced (only if warranted):**
- Worker edge pre-filter for known-bad traffic before Vercel.
- Cloudflare Access in front of `/admin`.
- Logpush / security analytics if traffic grows.
- (Durable Objects only if a realtime/collab feature is ever built.)

---

## 14. Code changes made

**None.** Storage and public forms don't exist, so an R2 helper or Turnstile
helper would be speculative code that contradicts the project's "Simplicity
First / no speculative abstractions" rule (and the prior Upstash review deferred
the same items for the same reasons). The Phase-1 work is **DNS/dashboard
configuration**, not code. Drop-in code sketches for R2 (§6) and Turnstile (§7)
live in this doc so they're ready when the triggering need arrives.

---

## 15. Required environment variables (future)

Document/add these **only when the corresponding feature is implemented** — do
not add unused vars to `.env.example` now.

**R2 (when storage ships):**

| Variable | Purpose |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Account id for R2 endpoint construction |
| `CLOUDFLARE_R2_ACCESS_KEY_ID` | R2 S3-compatible access key |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | R2 S3-compatible secret |
| `CLOUDFLARE_R2_BUCKET_NAME` | Target bucket |
| `CLOUDFLARE_R2_ENDPOINT` | `https://<account_id>.r2.cloudflarestorage.com` |
| `CLOUDFLARE_R2_PUBLIC_URL` | Public custom-domain base (e.g. `https://cdn.cookd.work`) |

**Turnstile (when adopted):**

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Client widget site key (public) |
| `TURNSTILE_SECRET_KEY` | Server verification secret |

---

## 16. Manual Cloudflare dashboard checklist

**Phase 1 (DNS — do now):**
- [ ] Add `cookd.work` to Cloudflare; update registrar nameservers.
- [ ] Recreate DNS records for Vercel (apex + `www`), **DNS-only / grey cloud**.
- [ ] Verify the domain still resolves to the Vercel app over HTTPS.
- [ ] Enable **DNSSEC** (and add the DS record at the registrar).
- [ ] Add **SPF / DKIM / DMARC** for Resend (when sending from `@cookd.work`).
- [ ] Confirm canonical host + redirect (apex vs www).
- [ ] Confirm Vercel preview deployments still work (`*.vercel.app` unaffected).

**Phase 2+ (only if/when adopted):**
- [ ] Create R2 buckets (`cookd-public`, `cookd-private`) + access keys + CORS.
- [ ] (R2 public) map a custom domain (e.g. `cdn.cookd.work`).
- [ ] Create a Turnstile site (Managed mode); store site + secret keys.
- [ ] (If proxying) switch records to proxied, set **SSL = Full (strict)**,
      enable **Always Use HTTPS**, **Bot Fight Mode**, managed WAF (log first).
- [ ] (Optional) Cloudflare Access policy on `/admin*`.

---

## 17. Risks & tradeoffs

- **Proxying in front of Vercel** is the main risk: SSL-mode misconfig
  (must be Full strict), cache conflicts, and the fact that **preview deploys
  bypass Cloudflare**. Default to DNS-only to avoid all of it.
- **Two providers for similar jobs:** resist adding CF Rate Limiting, CF Web
  Analytics, or CF KV — they duplicate Upstash / Vercel / Neon-backed pieces and
  add operational surface.
- **Speculative storage/Turnstile code** would rot before it's used — kept as
  doc sketches instead.
- **Email records** (SPF/DKIM/DMARC) are the one genuinely impactful Phase-1 item
  beyond DNS hygiene; skipping them risks auth mail landing in spam.

## 18. Future improvements

- R2 + `@aws-sdk/client-s3` storage layer (§6) when avatars/exports/uploads ship.
- Turnstile on signup (§7) if/when abuse appears.
- AI Gateway for AI spend visibility (§3H).
- Cloudflare proxy + managed WAF + Bot Fight (§8) once traffic justifies more
  than Vercel's firewall.
- QStash (Upstash, not Cloudflare Queues) for reminder delivery — already the
  chosen path in the [Upstash review](api-review-upstash.md).
