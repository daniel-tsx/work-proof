# Cookd — Roadmap

Status: **current** · Last updated: **2026-06-29**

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

## Shipped — Work memory (2026-06)

The "work memory, not daily work app" expansion (rationale below) shipped — Cookd
now captures the context around achievements, not just the achievements, and the
marketing repositions it as a **private work-memory / career-evidence** product
(more structured than a brag doc, more continuity than an AI chat):

1. **Universal Capture** (`/capture`) — paste a messy recap; one AI run sorts it
   into reviewed win / goal / learning drafts. Free within the monthly AI cap,
   unlimited on Pro; nothing is saved until confirmed.
2. **Personal Goals / OKR Tracker** (`/goals`) — owner-scoped goals (status,
   confidence, target date, success metric, optional review cycle) linked to the
   wins that prove progress. Manual CRUD is free.
3. **Learning & Skill Growth Log** (`/learning`) — private skill-growth entries
   (course / book / project / mentorship / experiment / article) linked to wins
   and goals. Manual CRUD is free.
4. **Pro "work-memory coach"** — AI goal-evidence analysis, goal/review
   summaries, learning-to-skill synthesis, and goal→competency mapping, gated by
   `canUseAdvancedGoalAnalysis` / `canUseLearningSynthesis` /
   `canUseAdvancedEvidenceLinks`. Pro AI usage is now recorded for visibility.

Schema in migration `0007`. See [`features/BILLING.md`](../features/BILLING.md)
for the Free vs Pro split (manual capture/goals/learning stay free; the AI coach
is the paid layer).

## Shipped — OpenAI model routing (2026-07)

The AI layer now calls OpenAI's Responses API directly through the Vercel AI
SDK, with `store:false`, per-feature timeouts/output caps, safe operational
telemetry, and deterministic fallbacks. Luna handles routine work; Terra with
medium reasoning is reserved for promotion readiness, goal→competency mapping,
and performance-review/promotion-packet synthesis. Google remains a temporary
explicit rollback provider. See [`features/AI.md`](../features/AI.md) and the
[`AI_PROVIDER_ROLLOUT.md`](../operations/AI_PROVIDER_ROLLOUT.md) runbook.

## Deferred (intentionally out of scope, structured to slot in later)

- **Capture integrations** — Calendar, Slack, Jira/Linear, GitHub, and email
  forward-in. Defer until Cookd has real user traction; the manual analogue is
  Quick Capture / Backfill. Add an `imports` table + per-source adapters under
  `lib/integrations/` when this becomes worth the OAuth, sync, privacy, and
  source-specific maintenance cost. Notion/Docs imports can remain a later
  adjacent source if users ask for document-based capture.
- **Reminder delivery** — email/push for the cadence preference (today it's an
  in-app nudge only).
- **Teams / sharing** — collaborator visibility, manager views.
- **Automated tests** — no runner exists yet; verification is typecheck + lint +
  build + manual.

## Expansion rationale — "Work memory, not daily work app"

**Shipped** (see "Shipped — Work memory" above) — kept here as the rationale and
non-goals behind that work. The expansion made Cookd more useful for employees
who open it after a week or a few weeks to save meaningful work, without forcing
a daily habit. The product stays centered on private career evidence, while
letting users capture adjacent work context that makes their achievements easier
to remember and explain.

Selected features:

1. **Universal Capture Inbox** — one freeform capture surface for wins, goals,
   learning notes, blockers, decisions, feedback, and other work context. AI
   should classify the note, extract one or more reviewed drafts, and save
   nothing until the user confirms.
2. **Personal Goals / OKR Tracker** — user-owned goals with status, target
   dates, measurable outcomes, and links to wins or learning notes. This should
   help users see which goals have evidence and which need more proof.
3. **Learning & Skill Growth Log** — private skill-growth notes for courses,
   books, experiments, lessons learned, practice, mentorship takeaways, and
   proof of progress. Skill entries should connect back to wins and review /
   promotion evidence.

Intentional non-goals for this direction:

- No Daily / Weekly Work Journal as a required workflow.
- No 1:1 Prep Workspace for now.
- No full task manager, shared project management, or team workspace.

Packaging direction:

- **Free** — manual goals, manual learning entries, normal win capture, and the
  existing monthly AI generation allowance. The product should remain useful
  before a user pays.
- **Pro / Premium** — unlimited AI-assisted Universal Capture, multi-item
  extraction from messy recaps, AI goal evidence analysis, AI learning-to-skill
  synthesis, generated goal/review summaries, and advanced links from goals /
  learning entries into promotion prep and custom rubrics. Treat Pro as the
  "AI work-memory coach" layer, not as a paywall around basic note storage.

## Near-term candidates (next)

- Resume-bullet polishing as a dedicated per-win flow.
- AI-assisted rubric parsing: turn pasted rubric text into competency rows
  (following the existing provider/fallback pattern; never inventing policy).
- Pin a default rubric per review cycle so "Analyze this cycle" pre-selects it.
- DOCX export alongside PDF/Markdown.
- Evidence-link previews / attachments.
