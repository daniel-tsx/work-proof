# Cookd — AI Layer

Status: **current**

How AI is used in Cookd, the rules every flow follows, and where each lives.
The provider is isolated so flows stay small and the app works **with no API key**.

## Grounding rules (apply to every flow)

- **Only the user's own data.** Flows are grounded strictly in the wins (and
  profile) the user provides. They never invent metrics, numbers, names, dates,
  job titles, or outcomes. Where a figure is missing, they nudge/ask — never
  fabricate.
- **Provider isolated.** Calls go through the [Vercel AI SDK](https://ai-sdk.dev)
  directly to provider APIs — there is no AI gateway. `src/lib/ai/provider.ts`
  centralizes per-feature model routing, reasoning effort, wall-clock timeout,
  output cap, retry count, `store:false`, and sanitized operational metadata.
  Structured flows use `generateText` with `Output.object` and a Zod schema;
  prose flows use `generateText`.
- **Graceful fallback.** Every flow has a deterministic, no-network fallback, so
  the product is fully usable when no provider is configured. Each
  entry point returns a `source` tag (`ai` vs `template`/`heuristic`/`rules`) so
  the UI can be honest about how a result was produced.
- **Provider selection.** `OPENAI_API_KEY` enables the primary OpenAI Responses
  path and is preferred when both keys exist. `AI_PROVIDER=openai|google`
  explicitly selects a provider; Google is retained as a rollback. An invalid
  selector or missing selected key uses the deterministic fallback.
- **Models.** Routine OpenAI flows use `gpt-5.6-luna`, overridable with
  `OPENAI_MODEL_LUNA`. Promotion-readiness analysis (including goal→competency
  mapping) and performance-review/promotion-packet generation use
  `gpt-5.6-terra` with medium reasoning, overridable with
  `OPENAI_MODEL_TERRA`. Google rollback models remain overridable with
  `GEMINI_MODEL` / `GEMINI_MODEL_HIGH`.
- **Bounded calls.** Every call carries a wall-clock timeout (20s light, 45s
  heavy), an output cap, and one SDK retry. On timeout, invalid output, or any
  provider error, the flow uses its deterministic fallback rather than hanging
  the Server Action.
- **Prompt boundary.** User-authored work and rubric text are serialized as
  JSON labelled `SOURCE_DATA` and explicitly treated as untrusted content, not
  instructions. Output is still normalized and grounded against valid ids.
- **Privacy-safe telemetry.** Existing PostHog generation events receive only
  feature, provider/model/tier, reasoning effort, status, latency, finish reason,
  token counts, retry cap, and a coarse error category — never prompt, output,
  or raw provider-error content.

## Flows

All flows are surfaced through `src/lib/ai/index.ts`.

| Flow | Entry (`index.ts`) | Provider impl | Fallback | Used by |
| --- | --- | --- | --- | --- |
| Brag-doc generation | `generateBragDoc` | `bragdoc.ts` | `templates.ts` | `actions/generated-docs.ts` → `/brag-docs/new`, `/reflect` |
| Quick Capture (text → win) | `draftWinFromText` | `extract.ts` | `heuristicExtract` | `actions/wins.ts` `draftWin` → `/wins/quick` |
| Backfill (text → many wins) | `draftWinsFromText` | `backfill.ts` | `heuristicSplit` | `actions/wins.ts` `draftBackfill` → `/wins/backfill` |
| Universal Capture (text → typed drafts) | `draftCaptureItems` | `capture.ts` | `heuristicCapture` | `actions/capture.ts` `draftCapture` → `/capture` |
| Strengthen a win | `coachWin` | `strengthen.ts` | `rulesCoach` | `actions/wins.ts` `coachWinAction` → win detail |
| Promotion readiness | `analyzeReadiness` | `readiness.ts` | `rulesReadiness` | `actions/readiness.ts` → `/prep`; **reused** by `mapGoalToCompetencies` (goal → competencies) |
| Goal evidence (Pro) | `analyzeGoalEvidence` | `goal-evidence.ts` | `rulesGoalEvidence` | `actions/goals.ts` `analyzeGoalEvidenceAction` → goal detail |
| Goal/review summary (Pro) | `generateGoalSummary` | `goal-summary.ts` | `templateGoalSummary` | `actions/goals.ts` `generateGoalSummaryAction` → goal detail |
| Learning synthesis (Pro) | `synthesizeLearning` | `learning-synthesis.ts` | `rulesLearningSynthesis` | `actions/learning.ts` `synthesizeLearningAction` → learning detail |

## OpenAI routing

| Route | Model tier | Reasoning | Why |
| --- | --- | --- | --- |
| Quick/Backfill/Universal Capture, Strengthen, ordinary brag-doc formats, goal evidence/summary, learning synthesis | Luna | none or low | Frequent restructuring and grounded writing where responsiveness matters. |
| Performance review + promotion packet | Terra | medium | High-stakes synthesis across multiple pieces of evidence. |
| Promotion readiness + goal→competency mapping | Terra | medium | Rubric interpretation and cross-evidence competency assessment. |

All routes retain the same 20s/45s timeouts, output caps, one retry, and
deterministic fallback. Terra is selected by feature/format in code, not by user
input, so arbitrary prompts cannot escalate model cost.

Preview evaluation, rollout gates, monitoring, and one-variable rollback are in
[`AI_PROVIDER_ROLLOUT.md`](../operations/AI_PROVIDER_ROLLOUT.md).

### Notes per flow

- **`generateBragDoc`** — returns Markdown for the chosen format/tone from
  selected wins. Performance-review and promotion-packet formats use Terra;
  the other formats use Luna.
- **`draftWinFromText`** — parses freeform text into a structured win draft
  (form-shaped). Strict-JSON prompt; defensively normalized; metric left empty
  when absent.
- **`draftCaptureItems`** — Universal Capture: sorts one messy recap into many
  **typed** drafts, each classified as a win, goal, or learning entry (anything
  ambiguous defaults to a win). Uses the heavy model with a single flat
  structured-output schema (more reliable than a discriminated union); each item
  is normalized to the matching entity's draft shape with empty fields left "".
  The fallback (`heuristicCapture`) splits the text into chunks and classifies
  each by keyword cues. Costs one credit per run, not per draft; nothing is
  saved until the user reviews and confirms via `saveCapture`.
- **`coachWin`** — returns `{ suggestedSummary, starRewrite, missing[],
  questions[] }`. Suggestions only; the user applies them via
  `applyWinSuggestion`.
- **`analyzeReadiness`** — maps wins onto a competency framework for a target
  track + level; returns per-competency coverage (`strong|some|thin|none`),
  evidence win ids, gaps, and suggestions. The framework is the generic
  `COMPETENCIES` (in `constants.ts`) by default, or a user's **custom rubric**
  competencies when supplied (via `input.competencies`), plus the rubric's
  optional pasted text (`input.rubricText`) used **only** to interpret each
  competency — never as evidence. The default fallback maps `impactCategory →
  competency`; for a custom rubric the fallback instead keyword-matches each win
  against the competency label/description (still only ever referencing real win
  ids). Custom rubrics are Pro-gated at the action layer (see
  [`BILLING.md`](BILLING.md)).
- **Work-memory coach (Pro)** — `analyzeGoalEvidence` rates how well a goal's
  linked wins evidence it (strength + supporting win ids + gaps + next steps);
  `generateGoalSummary` writes a review-ready Markdown progress summary;
  `synthesizeLearning` turns a learning entry (plus same-skill entries) into a
  skill-growth statement backed by linked wins. The "advanced evidence link"
  (`mapGoalToCompetencies`) **reuses** `analyzeReadiness` on the goal's linked
  wins. All are grounded only in the user's own data, return a `source` tag, and
  are **Pro-gated at the action layer** (`canUseAdvancedGoalAnalysis` /
  `canUseLearningSynthesis` / `canUseAdvancedEvidenceLinks`) — the entitlement is
  checked **before** the AI credit is consumed. See [`BILLING.md`](BILLING.md).

## Adding a new flow

1. Add a feature policy in `provider.ts`, then use `prepareAICall(feature)` in a
   provider implementation under `src/lib/ai/`. Use `sourceDataPrompt` for any
   user-authored input and add a deterministic fallback in the same file.
2. Expose a selector in `index.ts` that tries the selected provider when
   `isAIEnabled()` and falls back otherwise, returning a `source` tag and safe
   metadata.
3. Add types to `src/lib/ai/types.ts`; call it from an owner-scoped server
   action; keep the grounding rules above.
