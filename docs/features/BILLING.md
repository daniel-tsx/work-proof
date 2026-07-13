# Billing (Lemon Squeezy)

Status: **current** · Last updated: **2026-06-29**

How Cookd's Free/Pro billing works. Billing is **optional**: with no Lemon
Squeezy env vars set, the app runs with no plan limits and the billing UI is
hidden — exactly like the AI and email features degrade without their keys.

## Plans & entitlements

Two plans. Free is the default (no subscription row); Pro is one Lemon Squeezy
product with two variants (monthly + annual). Entitlements live in
[`src/lib/billing/plans.ts`](../../src/lib/billing/plans.ts):

| | Free | Pro |
| --- | --- | --- |
| AI generations / month | `FREE_AI_MONTHLY_LIMIT` (10) | Unlimited |
| Manual capture (Quick Capture, Backfill, Universal Capture) | ✓ (within the monthly cap) | ✓ (unlimited) |
| Manual goals & learning CRUD + basic links (goal↔win, learning↔win/goal) | ✓ | ✓ |
| Premium exports (PDF + formatted copy) | — | ✓ |
| Plain Markdown copy / download | ✓ | ✓ |
| Custom promotion rubrics (`canUseCustomRubrics`) | — | ✓ |
| Goal-evidence analysis + goal/review summaries (`canUseAdvancedGoalAnalysis`) | — | ✓ |
| Learning-to-skill synthesis (`canUseLearningSynthesis`) | — | ✓ |
| Advanced evidence links — map a goal onto competencies/rubric (`canUseAdvancedEvidenceLinks`) | — | ✓ |

Free users keep readiness analysis against the **default** Cookd rubric; saving
and analyzing against **custom** rubrics is Pro-only.

**Work-memory packaging.** Manual goals, learning entries, win capture, and the
basic links between them stay **free** — Pro is the *AI work-memory coach* layer
on top, never a paywall around basic note storage. Universal Capture (incl.
multi-item extraction) is available to Free **within the monthly AI cap** and is
unlimited on Pro; that "unlimited AI capture" is expressed by `aiMonthlyLimit`
(`null` on Pro), not a separate flag. The goal coach (evidence analysis,
summaries, competency mapping) and learning synthesis are **Pro-only**.

"AI generations" covers Quick Capture, Backfill, Universal Capture,
Strengthen-a-win, Promotion prep, and brag-doc generation, plus the Pro-only
goal coach (evidence analysis, goal summaries, goal→competency mapping) and
learning synthesis — each `draft…`/`analyze…`/generation run reserves one credit
(Universal Capture is one credit per run, not per draft). The effective plan is
derived from the subscription's
Lemon Squeezy status (`planFromSubscription`): `active` / `on_trial` /
`past_due` → Pro; `cancelled` keeps Pro until `ends_at`; everything else → Free.

## Graceful degradation

`isBillingConfigured()` is true only when **all** `LEMONSQUEEZY_*` vars are set.
When false, `getEntitlements()` returns Pro-equivalent access (no gating), the
`/billing` page shows a "not set up" notice, the account-menu Billing link is
hidden, and the webhook + checkout actions refuse to run.

## Environment variables

| Variable | Notes |
| --- | --- |
| `LEMONSQUEEZY_API_KEY` | API key (Settings → API). Use a test-mode key while developing. |
| `LEMONSQUEEZY_STORE_ID` | Store id (number). |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | Signing secret of the webhook; verifies incoming requests. |
| `LEMONSQUEEZY_VARIANT_PRO_MONTHLY` | Pro monthly variant id. |
| `LEMONSQUEEZY_VARIANT_PRO_ANNUAL` | Pro annual variant id. |

`NEXT_PUBLIC_APP_URL` is reused for the checkout redirect, so set it when
billing is on.

## Data model

Migration `0003`, schema in
[`src/db/schema/billing.ts`](../../src/db/schema/billing.ts):

- **`subscriptions`** — 1:1 with `user`. Mirrors the Lemon Squeezy subscription
  object (`lemon_squeezy_id`, `variant_id`, `status`, `renews_at` / `ends_at` /
  `trial_ends_at`, card brand/last4, and `lemon_squeezy_updated_at` for the
  ordering guard — migration `0004`). Plan + interval are derived only from the
  two configured Pro `variant_id` values; an unknown or missing variant never
  grants Pro. There is no separate plans table.
- **`usage_counters`** — `(user_id, period)` PK, `period` is a UTC `YYYY-MM`
  bucket. Enforces the Free monthly AI cap.
- **`billing_events`** — append-only audit log of every verified webhook.

## Webhook — `POST /api/billing/webhook`

[`route.ts`](../../src/app/api/billing/webhook/route.ts) +
[`webhook.ts`](../../src/lib/billing/webhook.ts). Node runtime. Security:

1. Reject if billing isn't configured (503).
2. Read the **raw body**, HMAC-SHA256 it with the webhook secret, and compare to
   the `X-Signature` header with `crypto.timingSafeEqual` (401 on mismatch).
3. Parse + validate shape (400 on bad payload).
4. Resolve the owner from `meta.custom_data.user_id` (set at checkout), falling
   back to the existing row's user. Upsert the subscription keyed by user — an
   **idempotent, absolute-state** write, so retries/duplicates are safe. A
   monotonic guard on `lemon_squeezy_updated_at` skips provably-stale events, so
   a late/out-of-order delivery can't overwrite newer state with older state.
5. Record the event (and resolved owner) to `billing_events`. Processing
   failure → 500 so Lemon Squeezy retries.

Subscribe the webhook to the `subscription_*` events.

## Flows — server actions

[`src/lib/billing/actions.ts`](../../src/lib/billing/actions.ts). Each action is
scoped to the signed-in user's **own** subscription (no IDOR):

- **Checkout** — `createCheckoutUrl(interval)` creates a hosted checkout with
  `custom_data.user_id` and returns its URL.
- **Upgrade / downgrade** — `changePlan(interval)` switches the subscription's
  variant (monthly ↔ annual). Lemon Squeezy prorates by default.
- **Cancel / resume** — `cancelMySubscription()` (access continues until
  `ends_at`) and `resumeMySubscription()` (un-cancels before expiry).
- **Manage payment** — `getCustomerPortalUrl()` returns a fresh Customer Portal
  URL.

The webhook is the source of truth; actions also write the returned state
immediately for a responsive UI.

## UI

- [`/pricing`](../../src/app/(marketing)/pricing/page.tsx) — the **public**
  marketing pricing page (Free vs Pro, value framing, pricing FAQ). Prices and
  the Free AI limit come from `plans.ts`, so marketing can't drift from
  checkout. There's also a pricing section + billing FAQ on the landing page.
- [`/billing`](../../src/app/(app)/billing/page.tsx) — plan + status, AI usage
  meter, and either Pro pricing cards (Free) or manage controls (Pro).
- [`billing-panel.tsx`](../../src/components/billing/billing-panel.tsx) — the
  client panel wiring the actions.
- Account menu links to `/billing` when billing is configured.

## Gating points

- AI actions call `consumeAiCredit()` once up front
  ([`usage.ts`](../../src/lib/billing/usage.ts)): for Free it checks the monthly
  cap with an atomic conditional upsert and reserves the credit; Pro is unlimited
  but the generation is **still recorded** in `usage_counters`, so per-user AI
  usage stays observable on `/billing` and in admin. Credits are attempt-based:
  a provider failure, timeout, invalid output, or no-key deterministic fallback
  still consumes the reserved Free-plan credit because the action returns a
  useful result.
- Brag-doc PDF + formatted-copy exports are gated by `canExport`
  ([`brag-doc-editor.tsx`](../../src/components/brag-docs/brag-doc-editor.tsx)).
- Custom rubrics are gated by `canUseCustomRubrics`: the rubric create/update
  actions ([`actions/rubrics.ts`](../../src/lib/actions/rubrics.ts)) and the
  custom-rubric path of `runReadiness`
  ([`actions/readiness.ts`](../../src/lib/actions/readiness.ts)) refuse for Free
  users and return an upgrade prompt; the UI shows a `ProUpgradeCard` /
  upgrade CTA. The default rubric path is never gated.
- The **goal coach** is gated by `canUseAdvancedGoalAnalysis`
  (`analyzeGoalEvidenceAction`, `generateGoalSummaryAction`) and
  `canUseAdvancedEvidenceLinks` (`mapGoalToCompetencies`, which also requires
  `canUseCustomRubrics` for a saved rubric) — all in
  [`actions/goals.ts`](../../src/lib/actions/goals.ts). **Learning synthesis** is
  gated by `canUseLearningSynthesis` (`synthesizeLearningAction` in
  [`actions/learning.ts`](../../src/lib/actions/learning.ts)). Each checks the
  entitlement **before** consuming the AI credit and returns `{ upgrade: true }`
  for Free; the `GoalCoachPanel` / `LearningSynthesisPanel` render a
  `ProUpgradeCard` instead of the buttons. Manual goal/learning CRUD is never
  gated.

Every gate derives from `getEntitlements()`, so when billing is unconfigured all
of these stay open (Pro-equivalent access).

## Setup & testing

1. In Lemon Squeezy (test mode): create a Pro product with monthly + annual
   variants; create an API key and a webhook pointing at
   `<NEXT_PUBLIC_APP_URL>/api/billing/webhook` subscribed to `subscription_*`.
2. Fill the `LEMONSQUEEZY_*` vars + `NEXT_PUBLIC_APP_URL`; run `pnpm db:migrate`
   (or `db:push`) to create the tables.
3. Use a test-mode card to subscribe; expose the webhook locally with a tunnel.
   Verify rows land in `subscriptions` / `billing_events` and that gating flips.

The focused AI suite (`pnpm test:ai`) covers fallback and routing invariants.
`pnpm test:security` covers Free/Pro quota separation and rejects unknown
variants for entitlement derivation. Also verify with typecheck + lint + build
+ a manual test-mode run.
