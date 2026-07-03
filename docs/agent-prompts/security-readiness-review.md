# Prompt — Security Readiness Review (defensive)

Use before launch or after auth/billing/data-model changes. Defensive only.
Best model: Opus/Fable-tier. Copy everything below the line.

---

You are working in the Cookd repository. Cookd stores **private career data**
(wins, review drafts, goals) — owner-scoped, single-user by design. Your task:
a **defensive security readiness review** — access-control review, ownership
validation, server-side authorization, webhook integrity, rate-limit review,
and private-data protection — with negative-path authorization tests run
locally.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/security-and-access-review.md` (your method + the
security model), `docs/architecture/api-review-upstash.md` (API inventory),
`docs/features/BILLING.md`, `docs/features/ADMIN.md`.

**Steps:** follow the playbook checklist: (1) owner-scoping on every query/
action in `src/lib/queries/` + `src/lib/actions/`, including cross-entity
links validating both rows belong to the caller; (2) negative-path tests
locally — as user A request user B's resources by id, expect refusal; as
non-admin request `/admin`, expect 404; (3) Pro entitlement gates enforced in
actions, before AI credit consumption; (4) billing webhook HMAC/idempotency/
ordering-guard intact; (5) rate-limit presets on all sensitive surfaces,
noting the fail-open posture; (6) no private data in logs/Sentry/PostHog/
cache, no secrets client-side; (7) security headers intact (no CSP is a known
gap — note, don't add unilaterally); (8) auth flow hygiene (token expiry,
error messages, session revocation).

**Scope boundaries:** review + surgical defensive fixes (add a missing scope/
gate/limit). Architectural changes (CSP, fail-closed limiting, new auth) are
**proposals only**. Local testing only — never probe the production site. No
destructive tests, no load tests.

**Safety:** defensive framing throughout; billing in test mode; don't print
`.env` values; no production access; no pushes.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`; rerun the
negative-path checks after any fix.

**Git:** one commit per fix group: `fix(security): <what was hardened>`;
review-only findings need no commit.

**Report:** findings with severity (P0 data exposure → P3 hardening), each
with file:line and the negative-path evidence; fixed vs proposed; explicitly
separate **verified locally** from **assumed**; update
`docs/architecture/api-review-upstash.md` if the API inventory changed.
