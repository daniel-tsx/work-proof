# Skill Spec — cookd-security-readiness-review

**Purpose:** defensive review of Cookd's access control and data protection —
ownership validation, server-side authorization, entitlement enforcement,
webhook integrity, rate-limit review, private-data protection — with
negative-path authorization tests run locally.

**When to use:** before launch; after changes to auth, billing, schema,
actions/queries, or admin; on a cadence.
**When not to use:** anything offensive/destructive (never); dependency CVE
triage (separate task); reviewing a specific diff (`eastbase-review-pr` +
this as context).

## Required inputs

- Trigger and scope (full review vs area, e.g. "the new goals/learning
  actions").
- Whether production has `UPSTASH_*` set (if known — affects the fail-open
  finding's severity).

## Required project docs

`docs/agents/playbooks/security-and-access-review.md` (method + the security
model paragraph) · `docs/architecture/api-review-upstash.md` (API inventory) ·
`docs/features/BILLING.md` · `docs/features/ADMIN.md`

## Workflow

The playbook's eight checks: owner-scoping sweep of `queries/`+`actions/`
(incl. cross-entity link validation) → local negative-path tests (user A vs
user B's ids; non-admin vs `/admin`) → entitlement gates in actions before
credit consumption → webhook HMAC/idempotency/ordering guard → rate-limit
presets on all sensitive surfaces → no private data in logs/Sentry/PostHog/
cache; no secrets client-side → headers intact (CSP absence = known gap, note
only) → auth-flow hygiene. Fix surgically; propose architecture-level changes
instead of implementing.

## Expected outputs

Findings by severity (P0–P3) with file:line + negative-path evidence;
surgical fixes; proposals for anything architectural.

**Files likely touched:** `src/lib/actions/*`, `src/lib/queries/*`,
`src/lib/billing/*`, `src/proxy.ts`, `docs/architecture/api-review-upstash.md`.

## Checks

`pnpm typecheck && pnpm lint && pnpm build`; rerun negative-path tests after
fixes.

## Safety boundaries

Defensive framing only; local targets only — never probe www.cookd.work; no
destructive or load tests; billing test mode; no `.env` values printed; no
pushes.

## Report format

Findings table (severity, file, evidence) → fixed vs proposed → verified
locally vs assumed → API-inventory doc updated?

## Example invocation

> Run the cookd-security-readiness-review skill scoped to the goals, learning,
> and rubrics actions — verify owner-scoping, cross-entity link validation,
> and the Pro gates, with negative-path tests as a second local user.
