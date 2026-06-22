import { google } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

/**
 * Shared Gemini provider helpers for the AI layer. Keeps model selection in one
 * place so each flow (brag docs, win extraction, coaching, readiness) stays small
 * and consistent. The `@ai-sdk/google` provider reads the API key from
 * `GOOGLE_GENERATIVE_AI_API_KEY` automatically, so no client wiring is needed.
 *
 * Two tiers: a fast default for light tasks and a higher-quality model for the
 * generation- and reasoning-heavy flows. Both are overridable via env.
 */

// Fast, cost-effective default for light tasks (extraction, coaching).
const DEFAULT_MODEL = process.env.GEMINI_MODEL ?? "gemini-3-flash-preview";
// Higher-quality model for long-form writing and rubric reasoning.
const HIGH_MODEL = process.env.GEMINI_MODEL_HIGH ?? "gemini-3.5-flash";

// Wall-clock budgets per tier. On timeout the call aborts and the caller falls
// back to its deterministic path instead of hanging the Server Action.
const LIGHT_TIMEOUT_MS = 20_000;
const HEAVY_TIMEOUT_MS = 45_000;

/** True when a Gemini key is configured; otherwise flows use their fallback. */
export function isAIEnabled(): boolean {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
}

/** The fast default model (Gemini 3 Flash). */
function defaultModel(): LanguageModel {
  return google(DEFAULT_MODEL);
}

/** The higher-quality model (Gemini 3.5 Flash) for harder flows. */
function highModel(): LanguageModel {
  return google(HIGH_MODEL);
}

/**
 * Shared call settings for light flows (Quick Capture, Strengthen). These are
 * simple restructuring tasks, so we use the fast model with a low thinking level
 * and a bounded, small output — cheaper and faster than Gemini 3's default
 * dynamic thinking. Spread into `generateText`/`generateObject`.
 */
export function lightCallSettings() {
  return {
    model: defaultModel(),
    maxOutputTokens: 2048,
    abortSignal: AbortSignal.timeout(LIGHT_TIMEOUT_MS),
    providerOptions: {
      google: { thinkingConfig: { thinkingLevel: "low" } },
    },
  };
}

/**
 * Shared call settings for the generation- and reasoning-heavy flows (brag docs,
 * readiness): the higher-quality model with default (dynamic) thinking. No token
 * cap — the output is long-form/variable, so the wall-clock timeout (not a token
 * limit) bounds the worst case and avoids truncating a valid result.
 */
export function heavyCallSettings() {
  return {
    model: highModel(),
    abortSignal: AbortSignal.timeout(HEAVY_TIMEOUT_MS),
  };
}
