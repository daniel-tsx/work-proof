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

## Shipped — Review Cycle Command Center + Custom Rubrics (2026-06)

Turns review-cycle and promotion prep from static evidence lists into a paid,
high-stakes preparation workflow:

1. **Custom promotion rubrics** — owner-scoped `rubrics` table (migration
   `0005`) with a `/rubrics` list/create/edit/delete area. Save a company's
   competency framework for a target level (name, track, target level, optional
   pasted rubric text, editable competency rows). **Pro-only** when billing is
   configured (`canUseCustomRubrics`); open when it isn't.
2. **Readiness against a chosen rubric** — `/prep` lets you analyze against the
   default Cookd rubric or any saved rubric; the AI flow accepts custom
   competencies + rubric text (grounding only), with a keyword-match fallback,
   and saved reports record which rubric was used.
3. **Review-cycle command center** — the cycle detail page adds a Preparation
   summary (days to review, win count, evidence-strength mix, what needs
   strengthening) and CTAs to analyze the cycle (scoped `/prep` deep link) or
   generate a review draft from its wins.

## Deferred (intentionally out of scope, structured to slot in later)

- **Capture integrations** — GitHub/Jira/Linear/Slack/Calendar/Notion auto-import
  (the manual analogue is Quick Capture). Add an `imports` table + per-source
  adapters under `lib/integrations/`.
- **Reminder delivery** — email/push for the cadence preference (today it's an
  in-app nudge only).
- **Teams / sharing** — collaborator visibility, manager views.
- **Automated tests** — no runner exists yet; verification is typecheck + lint +
  build + manual.

## Near-term candidates (next)

- Resume-bullet polishing as a dedicated per-win flow.
- AI-assisted rubric parsing: turn pasted rubric text into competency rows
  (following the existing provider/fallback pattern; never inventing policy).
- Pin a default rubric per review cycle so "Analyze this cycle" pre-selects it.
- DOCX export alongside PDF/Markdown.
- Evidence-link previews / attachments.
