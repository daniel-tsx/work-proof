# Cookd — Roadmap

Status: **current** · Last updated: **2026-06-19**

Where the product is and what's next. The MVP logbook has grown into a career
co-pilot; this tracks what shipped and what's intentionally deferred.

## Shipped — "From logbook to career co-pilot" (2026-06)

A pass focused on the capabilities that make Cookd worth paying for, all
grounded in the user's own wins and degrading gracefully without an API key:

1. **AI Quick Capture** — paste a note/Slack/PR → structured win draft
   (`/wins/quick`).
2. **Strengthen a win** — grounded AI coaching (sharper summary, STAR rewrite,
   gap flags) on the win detail page.
3. **Insights** — trends over time, category/skill distribution, evidence-
   strength mix, capture streak (`/insights`).
4. **Promotion prep** — competency gap analysis vs a target track + level, with
   coverage visualization and save-as-report (`/prep`).
5. **Premium exports** — brag-doc live Markdown preview, print-to-PDF, formatted
   (rich-text) copy.
6. **Capture cadence** — in-app nudges (`profiles.captureReminderCadence`) +
   one-click weekly reflection → status update (`/reflect`).

See [`features/AI.md`](../features/AI.md) and
[`features/ARCHITECTURE.md`](../features/ARCHITECTURE.md) for how these are built.

## Shipped — Monetization (2026-06)

**Free/Pro billing via Lemon Squeezy** (not Stripe). Optional and
flag-by-env: monthly + annual Pro, checkout, upgrade/downgrade, cancel/resume,
customer portal, a signature-verified webhook, and plan gating (Free monthly AI
cap + Pro-only premium exports). With the `LEMONSQUEEZY_*` vars unset the app
runs with no limits. See [`features/BILLING.md`](../features/BILLING.md).

## Deferred (intentionally out of scope, structured to slot in later)

- **Capture integrations** — GitHub/Jira/Linear/Slack/Calendar/Notion auto-import
  (the manual analogue is Quick Capture). Add an `imports` table + per-source
  adapters under `lib/integrations/`.
- **Reminder delivery** — email/push for the cadence preference (today it's an
  in-app nudge only).
- **Teams / sharing** — collaborator visibility, manager views.
- **Automated tests** — no runner exists yet; verification is typecheck + lint +
  build + manual.

## Near-term candidates (next, if monetization isn't started)

- Resume-bullet polishing as a dedicated per-win flow.
- Richer readiness: per-level rubric text, saved targets on review cycles.
- DOCX export alongside PDF/Markdown.
- Evidence-link previews / attachments.
