# Admin dashboard

Status: **current** · Last verified: **2026-07-13**

An internal operations console at `/admin`, gated to a single email address.
Read-only observability plus a few safe management actions — no destructive
operations.

## Access control

- Set `ADMIN_EMAIL` to one email. Only the signed-in account whose email matches
  (case-insensitive) can reach `/admin`. There is **no admin role in the
  database** — the env var is the sole source of truth.
- `isAdminEmail(email)` / `isAdminConfigured()` live in
  [`src/lib/admin/config.ts`](../../src/lib/admin/config.ts).
- `requireAdmin()` (in [`src/lib/admin/auth.ts`](../../src/lib/admin/auth.ts))
  gates every admin page/action: anonymous → redirect to `/login`; signed-in
  non-admin → **404** (`notFound()`) so the area's existence isn't disclosed.
- `isAdmin()` is the non-throwing variant used to conditionally render the
  "Admin dashboard" entry in the app's user dropdown.
- If `ADMIN_EMAIL` is unset, `/admin` is closed to everyone.

## Routes

| Route | What it shows |
| --- | --- |
| `/admin` | Platform-wide analytics: user/win totals + 7/30-day deltas, verified vs unverified, active sessions, content counts, active subscribers + est. MRR (when billing is on), and 14-day signup / win-capture bar charts. |
| `/admin/users` | Searchable, paginated table of every account with derived plan, verified status and win count. |
| `/admin/users/[id]` | One account: profile, content counts, subscription, recent wins, sessions — plus safe admin actions. |
| `/admin/subscribers` | Every Lemon Squeezy subscription joined to its account, with status/interval/dates/card and an MRR summary. Shows a "billing not configured" state when `LEMONSQUEEZY_*` is unset. |
| `/admin/billing-events` | The verified-webhook audit trail (`billing_events`) with processed/failed status. |
| `/admin/system` | A no-secrets snapshot of which integrations are wired up in this environment (DB liveness, auth, AI, billing, email, Upstash rate limiting, Turnstile, Google, Sentry, PostHog). |

## Data access

Admin queries are **deliberately not owner-scoped** — they aggregate across
every account and must only be reached through `requireAdmin()`. They live in
their own module so the owner-scoping invariant of `src/lib/queries/*` stays
clean:

- [`src/lib/admin/queries.ts`](../../src/lib/admin/queries.ts) — overview
  metrics, user list/detail, subscribers, billing events.
- [`src/lib/admin/system.ts`](../../src/lib/admin/system.ts) — env/config status.

## Management actions

Safe, non-destructive only. Server actions in
[`src/lib/admin/actions.ts`](../../src/lib/admin/actions.ts), each guarded by
`requireAdmin()`:

- **Edit name / role** — updates `user.name` and the account's `profiles.role`.
- **Mark email verified** — sets `user.emailVerified = true` (unblock a stuck
  user).
- **Revoke sessions** — deletes all `session` rows for the user (force sign-out),
  behind a confirmation dialog.

There is intentionally **no delete-user** action. If that's ever needed, add it
behind a typed confirmation.

## Env

| Variable | Required | Notes |
| --- | --- | --- |
| `ADMIN_EMAIL` | no | Single email that unlocks `/admin`. Unset → `/admin` 404s for everyone. |
