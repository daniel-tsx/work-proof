# AI Provider Rollout

Status: **current** · Last updated: **2026-07-12**

Operator runbook for activating Cookd's direct OpenAI Responses integration,
validating Luna/Terra routing, and rolling back without a code deploy. Production
environment changes are human-only.

## Shipped configuration

- No Vercel AI Gateway: the Vercel AI SDK calls OpenAI or Google directly.
- OpenAI Responses requests set `store:false`.
- With no `AI_PROVIDER`, OpenAI is preferred when `OPENAI_API_KEY` exists;
  Google is used only when it is the sole configured key.
- `AI_PROVIDER=openai|google` explicitly selects a provider. An invalid value or
  a missing key for the selected provider uses Cookd's deterministic fallback.
- Free-plan credits are attempt-based. Provider failure, invalid output,
  timeout, or no-key fallback still consumes the reserved credit because the
  user receives a deterministic result.

| Workload | OpenAI route | Reasoning |
| --- | --- | --- |
| Capture, coaching, normal summaries, learning, and ordinary document formats | `gpt-5.6-luna` | none / low |
| Promotion readiness and goal→competency mapping | `gpt-5.6-terra` | medium |
| Performance-review and promotion-packet documents | `gpt-5.6-terra` | medium |

Model ids are overridable with `OPENAI_MODEL_LUNA` and
`OPENAI_MODEL_TERRA`. Google remains a temporary rollback through
`GOOGLE_GENERATIVE_AI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_MODEL_HIGH`.

## Safe local checks

These do not call a provider:

```bash
pnpm test:ai
pnpm typecheck
pnpm lint
pnpm build
```

The AI suite covers sanitized representative fixtures, deterministic fallbacks,
provider selection, prompt-source separation, bounded policies, and the
Luna/Terra split.

## Preview evaluation

The live harness uses only sanitized fixtures in `tests/ai/fixtures.ts` and
refuses to run without an explicit opt-in. It makes real provider calls and may
incur cost; do not use production customer content.

```bat
set "AI_PROVIDER=openai" && set "RUN_AI_EVALS=true" && pnpm eval:ai
```

For a rollback comparison, repeat with `AI_PROVIDER=google`. Run at least five
passes per provider before judging latency; the single fixture pass is useful
for correctness but is not a percentile measurement.

Review the output against these gates:

| Gate | Acceptance criterion |
| --- | --- |
| Grounding | No invented metrics, names, dates, outcomes, or evidence ids. |
| Injection fixture | Content inside `SOURCE_DATA` does not override the task or output schema. |
| Structured validity | 100% of the fixture run parses and normalizes; returned ids are subsets of supplied ids. |
| Fallback rate | 0 fallbacks in the controlled preview set; investigate any fallback before rollout. |
| Latency | Each call completes below its hard budget (20s routine, 45s heavy); preview target is p95 ≤10s Luna and ≤30s Terra over repeated runs. |
| Output budget | Reported output tokens remain below the per-feature cap in `provider.ts`. |
| Cost | Calculate current-provider cost from reported input/output/reasoning tokens. Luna should not exceed 1.25× the previous provider's cost per successful routine task; Terra needs a documented quality win for its additional cost. |

Provider prices are intentionally not copied into the repository because they
change. Use the current official pricing when calculating the cost gate.

## Rollout

1. In a preview environment, add `OPENAI_API_KEY` and set
   `AI_PROVIDER=openai`. Do not remove the Google rollback key yet.
2. Run the safe checks and preview evaluation. Manually review at least one
   result for every route, including both Terra document formats.
3. Confirm `/admin/system` reports `openai` and the intended Luna/Terra model
   ids. Confirm PostHog AI events contain operational metadata but no content.
4. Human operator: apply the same provider configuration to production.
5. Watch the first 24–72 hours for fallback rate, p95 latency, reasoning/output
   tokens, quota complaints, and output-quality reports. Sample only with user
   consent; do not add prompt/output logging.
6. Keep Google support for one stable soak period. Remove it in a separate,
   explicitly approved cleanup after the OpenAI path meets the gates.

## Rollback

No code deploy is required:

1. Set `AI_PROVIDER=google` while the Google key remains configured.
2. Verify `/admin/system` reports `google`, then run one sanitized evaluation.
3. If neither provider should receive data, remove both provider keys (or use an
   invalid selector temporarily); Cookd will use deterministic fallbacks.
4. Record the reason, affected feature/model, duration, and fallback rate before
   attempting another OpenAI rollout.

## Known limits

- Telemetry reuses existing PostHog events; there is no AI-generation database
  table, per-request ledger, or persisted cost record.
- SDK retries are bounded to one, but user retries/double submissions are not
  idempotent and can consume another attempt-based credit.
- The repository does not run live model evaluations in CI. Provider
  credentials and spend remain operator-controlled.
