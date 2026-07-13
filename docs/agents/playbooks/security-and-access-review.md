# Playbook — Security & Access Review (defensive)

Status: **current** · For: periodic defensive reviews of Cookd's access
control, data protection, and abuse resistance.

This is a **defensive review**: access-control review, ownership validation,
server-side authorization, webhook integrity, rate-limit review, private-data
protection, and negative-path authorization tests. No offensive testing, no
destructive probes, no production targets — review code and test locally.

## 1. Read first

[`../../operations/SECURITY_ABUSE_PROTECTION.md`](../../operations/SECURITY_ABUSE_PROTECTION.md)
(the current full inventory + protection matrix — start here),
[`../../architecture/api-review-upstash.md`](../../architecture/api-review-upstash.md)
(superseded decision history),
[`../../features/BILLING.md`](../../features/BILLING.md) (webhook security
model), [`../../features/ADMIN.md`](../../features/ADMIN.md) (the one
deliberately cross-account area), `docs/architecture/security.html` (reference).

## 2. Cookd's security model in one paragraph

Almost everything is a Server Action behind `requireUser()`, and **every
non-admin query/mutation is owner-scoped by `userId`** (mutations match
`(id, userId)`). The only public HTTP surfaces are BetterAuth
(`/api/auth/[...all]`, IP rate-limited in `src/proxy.ts`) and the Lemon
Squeezy webhook (HMAC-verified, idempotent, ordering-guarded). Admin
(`/admin`) is env-gated to one email via `requireAdmin()` and intentionally
not owner-scoped. Rate limiting and caching are Upstash-backed: public auth
fails closed in production, while authenticated AI/billing, signed webhooks,
and the aggregate cache fail open behind independent controls. Turnstile
server-verifies signup and password-reset email requests.

## 3. Review checklist

1. **Ownership validation:** grep new/changed files under `src/lib/queries/`
   and `src/lib/actions/` — every read filters by `userId`; every mutation
   matches `(id, userId)`. Cross-entity links (win↔goal, learning↔goal,
   rubric→readiness) validate that **both** rows belong to the caller.
2. **Negative-path authorization tests (local):** as user A, request user B's
   win/goal/learning/rubric/brag-doc by id (direct URL + action payload) —
   expect not-found/refusal, never data. As a signed-in non-admin, request
   `/admin` — expect 404.
3. **Entitlement enforcement:** Pro gates (`canUseCustomRubrics`,
   `canUseAdvancedGoalAnalysis`, `canUseLearningSynthesis`,
   `canUseAdvancedEvidenceLinks`, `canExport`) are enforced **in the action**,
   not just hidden in UI; entitlement checks precede AI credit consumption.
4. **Webhook integrity:** raw-body HMAC with `timingSafeEqual`, idempotent
   absolute-state upsert, `lemon_squeezy_updated_at` monotonic guard, audit row
   in `billing_events` — confirm none of it was weakened by recent changes.
5. **Rate limits:** auth POSTs (proxy), AI actions, billing actions, webhook
   flood guard — presets still applied to any **new** sensitive action; verify
   each named failure policy and whether production has `UPSTASH_*` set (flag
   if unknown).
6. **Private-data protection:** no owner-scoped data in logs, Sentry events
   (`beforeSend` strips bodies/cookies), PostHog props, or admin cache
   (`getAdminOverview` caches aggregates only). No secrets client-side (only
   the designed `NEXT_PUBLIC_*` keys).
7. **Headers/config:** baseline security headers in `next.config.ts` intact;
   note the known gap (no CSP yet) rather than quietly adding one.
8. **Auth flows:** reset/verification tokens single-use + expiring (BetterAuth
   defaults), sign-in errors don't leak account existence, session revocation
   works (admin action).

## 4. Fixing

Fix defensively and surgically (add the missing scope/gate/limit; don't
restructure). Anything architectural (CSP, new auth providers, changing a
documented failure policy) → propose unless the current task explicitly
authorizes the change.

## 5. Verify & hand off

`pnpm test:security && pnpm typecheck && pnpm lint && pnpm build` + rerun the negative-path checks
you relied on. Report findings with severity (P0 data exposure → P3 hardening
nice-to-have), what was fixed vs proposed, and explicitly state which checks
were **verified locally** vs **assumed**. Update
[`../../operations/SECURITY_ABUSE_PROTECTION.md`](../../operations/SECURITY_ABUSE_PROTECTION.md)
if the API inventory changed.
