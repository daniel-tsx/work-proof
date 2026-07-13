# Security & Abuse Protection

Status: **current** · Last verified: **2026-07-13**

The launch security and cost-control source of truth for Cookd. This review is
based on the actual Next.js routes, Server Actions, database schema, billing
gates, provider calls, email cron, and deployment model at this commit. The
older [Upstash](../architecture/api-review-upstash.md) and
[Cloudflare](../architecture/cloudflare-review.md) reviews are retained as
superseded decision history.

## Product and surface inventory

Cookd is a private, single-user work-memory app. Public pages are static
marketing, pricing, example, and legal content. Public mutations are limited to
Better Auth and the signed Lemon Squeezy webhook. The app shell and all product
Server Actions require a session. There are no public contact/submission forms,
public share links, API keys, file uploads, media/transcription processing,
Trigger.dev tasks, QStash jobs, team invitations, or anonymous AI endpoints.

External/cost-bearing systems:

- Better Auth + Neon for signup, sessions, password reset, and verification.
- Resend for reset, verification, and dormant capture-reminder email.
- OpenAI (primary) or Google (rollback) for ten authenticated AI flows.
- Lemon Squeezy for checkout/subscription management and signed webhooks.
- Upstash Redis for durable rate limiting and one non-sensitive admin cache.
- Vercel for hosting and the daily reminder cron; Cloudflare is DNS-only today.

## Findings, ordered by launch severity

### P1 — fixed in code

- Public auth used one shared IP bucket and failed open in production. Signup,
  credential attempts, reset email, and verification email now have different
  policies; email-triggering flows add a per-address bucket; production auth
  fails closed when Upstash is missing or unavailable.
- Signup and password-reset email requests were open to scripted traffic.
  Managed Turnstile now runs only on those two public flows, verified by Better
  Auth server-side with action and hostname checks.
- Missing Resend credentials caused raw email addresses and reset/verification
  links to be printed to server logs. Production now refuses the send, and local
  fallback logs neither recipients nor tokens.
- A sustained script could stay below the AI minute burst cap indefinitely,
  especially while billing was disabled (Pro-equivalent access). Every AI action
  now has both 8/minute and 200/day per-user abuse budgets, in addition to the
  separate Free-plan monthly product quota.
- Any active Lemon Squeezy variant could previously derive Pro access. Only the
  two configured Pro variant IDs now grant Pro entitlements.

### P2 — fixed in code

- Overlapping reminder-cron runs could email the same person twice. Each
  recipient is now atomically claimed in Postgres before sending, failed sends
  release the claim, and a run sends at most 200 messages.
- Raw IP, email, and user identifiers were used in Redis keys. All limiter keys
  are now HMAC-SHA-256 values peppered with `BETTER_AUTH_SECRET`.
- The proxy trusted an unvalidated first `x-forwarded-for` value. It now prefers
  Vercel's platform header, validates IP syntax, and only then falls back to
  Vercel's documented aliases.
- Goal/settings review-cycle IDs and generated-document win IDs could preserve
  foreign references from crafted Server Action payloads. They are now resolved
  against the caller before persistence.
- Auth and webhook payloads had only platform defaults. Auth proxy bodies are
  capped at 64 KiB; webhook bodies at 256 KiB; bulk capture/document inputs have
  explicit item/character caps.

### P3 — remaining hardening

- No CSP is deployed. Existing clickjacking, MIME, referrer, and permissions
  headers remain intact; CSP needs a separate report-only rollout because of
  inline styles, theming, Turnstile, Sentry, and PostHog.
- IP limiting cannot stop a distributed botnet. Turnstile covers the two highest
  value anonymous flows; revisit adaptive login challenges only if credential
  abuse appears.
- Billing webhook state changes are idempotent and ordered, but identical valid
  deliveries still create separate audit rows. This is bounded to a party with
  the webhook secret and does not repeat a paid downstream call.
- The reminder feature defaults eligible profiles to weekly. It remains dormant
  pre-launch. A human must confirm product consent/launch policy before setting
  `CRON_SECRET`; code-level abuse controls do not make that product decision.

## Protection matrix

| Operation | Auth required | Identifier | Rate limit | Turnstile | Quota / concurrency | Failure behavior / notes |
| --- | ---: | --- | --- | ---: | --- | --- |
| Email sign-in | No | HMAC(IP) | 15 / 10 min, sliding | No | Better Auth credentials/session controls | Auth limiter fails closed in production; challenge omitted for normal login UX. |
| Email signup | No | HMAC(IP) | 5 / hour, sliding | **Yes** | Unique normalized auth email | Turnstile action `cookd_auth`; server verifies hostname; auth limiter and Turnstile fail closed. |
| Request password-reset email | No | HMAC(IP) + HMAC(email) | 5 / 15 min per IP + 3 / hour per email, sliding | **Yes** | Better Auth expiring/single-use token | Generic UI avoids account enumeration; Resend must be configured in production. |
| Consume password-reset token | No (token) | HMAC(IP) | 10 / 10 min, sliding | No | Better Auth token expiry/single use | Token is the security boundary; auth limiter fails closed in production. |
| Resend verification email | Session expected by product UI | HMAC(IP) + HMAC(email) | 5 / 15 min per IP + 3 / hour per email, sliding | No | Better Auth verification token | No challenge during normal authenticated use. |
| Google OAuth | No | Provider/state controls | None added | No | OAuth state + provider controls | No Cookd email/API cost before provider callback; adding a challenge would add friction without current value. |
| AI generation (all 10 flows) | **Yes** | HMAC(user ID) | 8 / min sliding + 200 / day fixed | No | Free: 10/month atomic DB reservation; Pro: product-unlimited; provider timeout, max output, one retry | Rate limiter fails open; auth, ownership, entitlement, and monthly quota remain independent. |
| Lemon Squeezy actions | **Yes** | HMAC(user ID) | 10 / min, sliding | No | Owner subscription lookup + configured-variant allowlist | Limiter fails open; Lemon state and owner checks remain authoritative. |
| Billing webhook | HMAC signature | HMAC(IP) | 60 / min, sliding | No | Raw-body HMAC, 256 KiB cap, absolute-state upsert, monotonic timestamp, audit row | Limiter fails open; invalid signature is always rejected. |
| Capture-reminder cron | Bearer `CRON_SECRET` | N/A | No Redis limit | No | Atomic per-recipient claim; 200/run; cadence window; verified email only | Unset secret returns 401. Failed send releases claim. Dormant until manually enabled. |
| Bulk capture/backfill saves | **Yes** | N/A | None added | No | Zod item limits (15 universal capture; 50 direct bulk) + owner IDs | Database-only, user-deletable operations; validation is proportionate. |
| Product CRUD/search/reads | **Yes** | N/A | None added | No | `requireUser()` + owner-scoped queries/mutations | No paid API and low amplification; Redis is intentionally not in this hot path. |
| Brag-doc download/export | **Yes** | N/A | None added | No | Client-side generation from already-authorized content; plan UI/gate | No download endpoint, storage, or server-side rendering job exists. |
| Admin | **Admin email** | N/A | None added | No | `requireAdmin()` on every page/action; non-admin 404 | One operator; Cloudflare Access is optional defense-in-depth only. |

## Application rate-limit implementation

`src/lib/rate-limit.ts` is the single abstraction. Policies are named and use
Upstash sliding windows except the fixed daily AI budget. HTTP auth/webhook
blocks carry `429`, `Retry-After`, `RateLimit-Limit`, `RateLimit-Remaining`, and
`RateLimit-Reset` where practical. An unavailable production auth limiter
returns `503` with a retry hint instead of pretending the client exceeded a
quota. Server Actions return a consistent, non-technical action error because
Next.js owns the outer Server Action HTTP envelope.

Failure choices are intentional:

- **Fail closed in production:** all public email/password auth policies and
  Turnstile. A short auth outage is safer than unbounded signup/reset email or
  credential abuse. Local/test environments allow unconfigured Upstash and use
  Cloudflare's official always-pass Turnstile test keys.
- **Fail open:** authenticated AI and billing actions, plus the signed webhook.
  Session/ownership, plan quotas, configured variants, provider limits, and HMAC
  verification remain independent. A Redis incident should not block existing
  users or Lemon Squeezy delivery.

Do not add Redis to ordinary reads, CRUD, search, exports, or private-data
caching without a new cost/abuse case.

## Turnstile implementation

- Client: `src/components/auth/turnstile-check.tsx`, Managed widget with
  interaction-only appearance, accessible status/error text, reserved layout,
  automatic expiry refresh, and reset after a spent/failed token.
- Server: Better Auth's captcha plugin in `src/lib/security/turnstile.ts`.
  Protected endpoints are exactly `/sign-up/email` and
  `/request-password-reset`.
- Validation: Cloudflare Siteverify happens server-side. Better Auth checks
  success, expected action `cookd_auth`, and the hostnames derived from
  the configured app/site URLs plus Vercel's deployment URL. Cloudflare tokens
  expire after five minutes and are single-use; invalid/replayed/provider-error
  responses stop the auth operation.
- Local/test: when no real key is set outside production, the official always-
  pass visible test pair is used. Cloudflare's test response uses its documented
  `test` action; production widgets use `cookd_auth`. Production never
  substitutes test keys.
- Production with a missing public site key reports that verification is
  unavailable in the UI. A missing/invalid server secret or provider outage
  fails closed on the server. The admin system page exposes configured/not-
  configured status without secrets.

## Environment variables

| Variable | Production requirement | Exposure | Notes |
| --- | --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | **Required for public auth** | Server only | Also enables AI/billing/webhook limiting and the admin aggregate cache. |
| `UPSTASH_REDIS_REST_TOKEN` | **Required for public auth** | Server only | Missing/mismatched pair makes production auth fail closed. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | **Required for signup/reset request** | Public by design | Use separate preview and production widgets/hostname allowlists. |
| `TURNSTILE_SECRET_KEY` | **Required for signup/reset request** | **Server only** | Never prefix with `NEXT_PUBLIC_`. |
| `RESEND_API_KEY` | **Required for usable production recovery/verification** | Server only | Missing production key refuses email and never logs the link. |
| `EMAIL_FROM` | Required for launch-quality delivery | Server only | Must be a verified sender; sender-domain setup is human-only. |
| `BETTER_AUTH_SECRET` | Required | Server only | Also peppers rate-limit identifiers. Rotation resets sessions and limiter buckets. |
| `CRON_SECRET` | Required only when reminder delivery is intentionally launched | Server only | Leave unset to keep the dormant reminder cron inert. |

## Cloudflare / edge protection (manual, not deployed)

Cookd currently uses Cloudflare **DNS-only**. Cloudflare WAF and Rate Limiting do
not see traffic in that mode, so no external rule is claimed as active.
Turnstile works without proxying and does not require a Cloudflare-proxied zone.

Prefer a loose **Vercel Firewall** rate rule first because Vercel is already the
edge/origin boundary. Suggested initial rule: match `POST /api/auth/*`, count by
client IP, log at `100 requests / 10 minutes` for 48–72 hours, then Challenge
(not deny) if legitimate traffic stays well below it. This is a spike filter
before Vercel Functions, not a replacement for operation-specific app limits.
Vercel WAF Rate Limiting is available on all plans, but uses a priced allowance;
Hobby includes one fixed-window rule, so confirm the plan slot and expected
allowed-request cost before publishing it.

If Cloudflare proxy/WAF is deliberately enabled later, first resolve the client
IP boundary: Vercel currently overwrites `X-Forwarded-For` from an upstream
proxy and only supports a custom trusted proxy on Enterprise. Without that, app
IP buckets would see Cloudflare egress addresses and could block unrelated
users. Preview `*.vercel.app` deployments also bypass Cloudflare rules.

After that prerequisite, roll out these rules manually:

| Order | Match | Characteristic | Threshold | Action | Rollout |
| --- | --- | --- | --- | --- | --- |
| 1 | `http.request.method eq "POST" and starts_with(http.request.uri.path, "/api/auth/")` | `ip.src` | 100 / 10 min | Log, then Managed Challenge | Observe 72h before enforcement; keep app limits authoritative. |
| 2 | `http.request.method eq "POST" and http.request.uri.path eq "/api/billing/webhook"` | `ip.src` | 300 / min | Log, then block 60s | Never challenge machine webhooks; confirm Lemon delivery IP behavior first. |
| 3 | obvious scanner paths (`/.env`, `/.git`, `/wp-admin`, `/phpmyadmin`) | `ip.src` | Match | Block | Safe noise rule; unrelated to app authorization. |

Current Cloudflare plan limits matter: Free has one rate rule, a 10-second
counting period, and path-only matching; Pro has two rules and periods up to one
minute but still cannot match method; Business has five rules, method matching,
and periods up to ten minutes. Therefore the exact POST rules above need
Business+ (or Enterprise). On Free/Pro, do not use a broad `/api/auth/*` path
rule that counts session GETs and OAuth callbacks; keep Vercel + application
controls instead. Start any edge rule in log mode because distributed counters
can enforce a few seconds late and shared NATs can create false positives.

## Verification

Automated (no live service credentials):

```bash
pnpm test:security
pnpm test:ai
pnpm typecheck
pnpm lint
pnpm build
```

`test:security` uses injectable Upstash adapters and a local Siteverify stub. It
covers under/over/reset behavior, different identifiers, anonymous IP parsing,
hashed Redis identifiers, production failure modes, Turnstile missing/invalid/
wrong-action/hostname tokens and provider outage, Free/Pro quota separation, and
configured-variant entitlement enforcement. It also exercises relationship-ID,
bulk-item, and persisted-content validation bounds.

Manual integration path (preview/test credentials only):

1. Configure preview Upstash and Cloudflare's documented test site/secret pair.
2. Signup and request reset below the limits; confirm Turnstile succeeds and
   Resend receives one message.
3. Repeat until a `429` and verify `Retry-After`/`RateLimit-*` headers.
4. Remove/invalidly pair Upstash in a production-mode preview; sensitive auth
   must return `503`, while an existing authenticated read still works.
5. Use Cloudflare always-fail and already-spent test secrets; the auth mutation
   must stop before account creation/email.
6. With test-mode billing, send valid, invalid, duplicate, stale, and unknown-
   variant events; only configured Pro variants may grant Pro.
7. Invoke two reminder jobs concurrently against a disposable local/test DB;
   each due user must receive at most one send and failures must be eligible on
   the next run. Never run this against production.

## Known limitations / launch checklist

- [ ] Set and verify production Upstash credentials; code now treats them as an
  auth availability dependency.
- [ ] Create separate Turnstile preview/production widgets, restrict production
  hostnames, and set both keys. No dashboard change was made by this audit.
- [ ] Verify Resend sender domain, SPF/DKIM/DMARC, and production delivery.
- [ ] Keep `CRON_SECRET` unset until reminder consent and launch timing are
  explicitly approved.
- [ ] Run the manual preview integration path above; local automated tests do not
  prove live Upstash, Cloudflare, Resend, Lemon Squeezy, or Vercel configuration.
- [ ] Configure the documented Vercel Firewall rule in log mode if its plan slot
  and priced allowance are acceptable. No Vercel/Cloudflare rule was deployed;
  Cloudflare WAF is intentionally unavailable under DNS-only mode.
- [ ] Monitor `429`, `503`, Turnstile validation failures, AI daily-limit hits,
  Resend failures, and webhook signature failures after launch; tune from real
  traffic, especially shared corporate NATs.
