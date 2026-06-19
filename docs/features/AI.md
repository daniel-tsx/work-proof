# Cookd — AI Layer

Status: **current**

How AI is used in Cookd, the rules every flow follows, and where each lives.
The provider is isolated so flows stay small and the app works **with no API key**.

## Grounding rules (apply to every flow)

- **Only the user's own data.** Flows are grounded strictly in the wins (and
  profile) the user provides. They never invent metrics, numbers, names, dates,
  job titles, or outcomes. Where a figure is missing, they nudge/ask — never
  fabricate.
- **Provider isolated.** Claude calls go through `src/lib/ai/provider.ts`
  (`AI_MODEL`, `createAnthropic`, `textFromMessage`, `parseJsonObject`). The
  legacy brag-doc flow (`claude.ts`) keeps its own inline client for historical
  reasons.
- **Graceful fallback.** Every flow has a deterministic, no-network fallback, so
  the product is fully usable when `ANTHROPIC_API_KEY` is unset. Each entry point
  returns a `source` tag (`ai` vs `template`/`heuristic`/`rules`) so the UI can
  be honest about how a result was produced.
- **Model:** `claude-sonnet-4-6` by default; override with `ANTHROPIC_MODEL`.

## Flows

All flows are surfaced through `src/lib/ai/index.ts`.

| Flow | Entry (`index.ts`) | Provider impl | Fallback | Used by |
| --- | --- | --- | --- | --- |
| Brag-doc generation | `generateBragDoc` | `claude.ts` | `templates.ts` | `actions/generated-docs.ts` → `/brag-docs/new`, `/reflect` |
| Quick Capture (text → win) | `draftWinFromText` | `extract.ts` | `heuristicExtract` | `actions/wins.ts` `draftWin` → `/wins/quick` |
| Strengthen a win | `coachWin` | `strengthen.ts` | `rulesCoach` | `actions/wins.ts` `coachWinAction` → win detail |
| Promotion readiness | `analyzeReadiness` | `readiness.ts` | `rulesReadiness` | `actions/readiness.ts` → `/prep` |

### Notes per flow

- **`generateBragDoc`** — returns Markdown for the chosen format/tone from
  selected wins. Structured prompt per format in `claude.ts`.
- **`draftWinFromText`** — parses freeform text into a structured win draft
  (form-shaped). Strict-JSON prompt; defensively normalized; metric left empty
  when absent.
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

## Adding a new flow

1. Add a provider impl file under `src/lib/ai/` using the `provider.ts` helpers,
   plus a deterministic fallback in the same file.
2. Expose a selector in `index.ts` that tries Claude when keyed and falls back
   otherwise, returning a `source` tag.
3. Add types to `src/lib/ai/types.ts`; call it from an owner-scoped server
   action; keep the grounding rules above.
