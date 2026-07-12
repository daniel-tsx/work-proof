import { google } from "@ai-sdk/google";
import {
  openai,
  type OpenAIResponsesProviderOptions,
} from "@ai-sdk/openai";
import type { LanguageModel, LanguageModelUsage } from "ai";

export type AIFeature =
  | "quick-capture"
  | "backfill"
  | "universal-capture"
  | "strengthen-win"
  | "brag-doc"
  | "career-packet"
  | "promotion-readiness"
  | "goal-evidence"
  | "goal-summary"
  | "learning-synthesis";

export type AIProviderName = "google" | "openai";
export type AIModelTier = "luna" | "terra";
export type AIReasoningEffort = "none" | "low" | "medium";

type FeaturePolicy = {
  googleTier: "light" | "heavy";
  openaiTier: AIModelTier;
  reasoningEffort: AIReasoningEffort;
  timeoutMs: number;
  maxOutputTokens: number;
};

const FEATURE_POLICIES: Record<AIFeature, FeaturePolicy> = {
  "quick-capture": {
    googleTier: "light",
    openaiTier: "luna",
    reasoningEffort: "none",
    timeoutMs: 20_000,
    maxOutputTokens: 2_048,
  },
  backfill: {
    googleTier: "heavy",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 45_000,
    maxOutputTokens: 8_192,
  },
  "universal-capture": {
    googleTier: "heavy",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 45_000,
    maxOutputTokens: 8_192,
  },
  "strengthen-win": {
    googleTier: "light",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 20_000,
    maxOutputTokens: 2_048,
  },
  "brag-doc": {
    googleTier: "heavy",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 45_000,
    maxOutputTokens: 8_192,
  },
  "career-packet": {
    googleTier: "heavy",
    openaiTier: "terra",
    reasoningEffort: "medium",
    timeoutMs: 45_000,
    maxOutputTokens: 8_192,
  },
  "promotion-readiness": {
    googleTier: "heavy",
    openaiTier: "terra",
    reasoningEffort: "medium",
    timeoutMs: 45_000,
    maxOutputTokens: 8_192,
  },
  "goal-evidence": {
    googleTier: "light",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 20_000,
    maxOutputTokens: 2_048,
  },
  "goal-summary": {
    googleTier: "heavy",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 45_000,
    maxOutputTokens: 4_096,
  },
  "learning-synthesis": {
    googleTier: "light",
    openaiTier: "luna",
    reasoningEffort: "low",
    timeoutMs: 20_000,
    maxOutputTokens: 2_048,
  },
};

const GOOGLE_LIGHT_MODEL = process.env.GEMINI_MODEL ?? "gemini-3-flash-preview";
const GOOGLE_HEAVY_MODEL = process.env.GEMINI_MODEL_HIGH ?? "gemini-3.5-flash";
const OPENAI_LUNA_MODEL = process.env.OPENAI_MODEL_LUNA ?? "gpt-5.6-luna";
const OPENAI_TERRA_MODEL = process.env.OPENAI_MODEL_TERRA ?? "gpt-5.6-terra";
const MAX_RETRIES = 1;

export type AICallMetadata = {
  feature: AIFeature;
  provider: AIProviderName | "none";
  model: string | null;
  tier: AIModelTier | null;
  reasoningEffort: AIReasoningEffort | null;
  status: "succeeded" | "fallback";
  durationMs?: number;
  finishReason?: string;
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  cachedInputTokens?: number;
  totalTokens?: number;
  maxRetries: number;
  errorCategory?: string;
};

export type AIProviderResult<T> = {
  value: T;
  metadata: AICallMetadata;
};

type CompletedCall = {
  totalUsage: LanguageModelUsage;
  finishReason: string;
};

type JSONValue =
  | string
  | number
  | boolean
  | null
  | JSONValue[]
  | { [key: string]: JSONValue };
type ProviderOptions = Record<string, { [key: string]: JSONValue }>;

function configuredProvider(): AIProviderName | null {
  const requested = process.env.AI_PROVIDER;

  if (requested === "openai") {
    return process.env.OPENAI_API_KEY ? "openai" : null;
  }
  if (requested === "google") {
    return process.env.GOOGLE_GENERATIVE_AI_API_KEY ? "google" : null;
  }
  if (requested) return null;

  // OpenAI is the primary path. Google remains available when explicitly
  // selected or when it is the only configured key, keeping rollback simple.
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) return "google";
  return null;
}

function modelFor(
  provider: AIProviderName,
  policy: FeaturePolicy,
): { model: LanguageModel; modelId: string; tier: AIModelTier | null } {
  if (provider === "google") {
    const modelId =
      policy.googleTier === "light" ? GOOGLE_LIGHT_MODEL : GOOGLE_HEAVY_MODEL;
    return { model: google(modelId), modelId, tier: null };
  }

  const modelId =
    policy.openaiTier === "luna" ? OPENAI_LUNA_MODEL : OPENAI_TERRA_MODEL;
  return { model: openai.responses(modelId), modelId, tier: policy.openaiTier };
}

/** True when the selected provider has a server-side API key configured. */
export function isAIEnabled(): boolean {
  return configuredProvider() !== null;
}

export function getFeaturePolicy(feature: AIFeature): Readonly<FeaturePolicy> {
  return FEATURE_POLICIES[feature];
}

/** No-secrets status for admin and diagnostics surfaces. */
export function getAIConfiguration(): {
  enabled: boolean;
  provider: AIProviderName | null;
  models: string[];
} {
  const provider = configuredProvider();
  if (!provider) return { enabled: false, provider: null, models: [] };

  const models = new Set(
    Object.values(FEATURE_POLICIES).map(
      (policy) => modelFor(provider, policy).modelId,
    ),
  );
  return { enabled: true, provider, models: [...models] };
}

/**
 * Prepares one provider call and a sanitizer that turns the result into safe
 * operational metadata. Prompts and generated content are never included.
 */
export function prepareAICall(feature: AIFeature) {
  const provider = configuredProvider();
  if (!provider) throw new Error("AI provider is not configured");

  const policy = FEATURE_POLICIES[feature];
  const selected = modelFor(provider, policy);
  const startedAt = Date.now();

  const openaiOptions = {
    reasoningEffort: policy.reasoningEffort,
    store: false,
    strictJsonSchema: true,
  } satisfies OpenAIResponsesProviderOptions;

  const providerOptions: ProviderOptions | undefined =
    provider === "openai"
      ? { openai: openaiOptions }
      : policy.googleTier === "light"
        ? { google: { thinkingConfig: { thinkingLevel: "low" as const } } }
        : undefined;

  return {
    settings: {
      model: selected.model,
      maxOutputTokens: policy.maxOutputTokens,
      maxRetries: MAX_RETRIES,
      abortSignal: AbortSignal.timeout(policy.timeoutMs),
      providerOptions,
    },
    metadata(result: CompletedCall): AICallMetadata {
      const usage = result.totalUsage;
      return {
        feature,
        provider,
        model: selected.modelId,
        tier: selected.tier,
        reasoningEffort:
          provider === "openai" ? policy.reasoningEffort : null,
        status: "succeeded",
        durationMs: Date.now() - startedAt,
        finishReason: result.finishReason,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        reasoningTokens: usage.outputTokenDetails.reasoningTokens,
        cachedInputTokens: usage.inputTokenDetails.cacheReadTokens,
        totalTokens: usage.totalTokens,
        maxRetries: MAX_RETRIES,
      };
    },
  };
}

function errorCategory(error?: unknown): string {
  if (!error) return "not_configured";
  if (error instanceof DOMException) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return "timeout";
    }
  }
  const name = error instanceof Error ? error.name.toLowerCase() : "";
  if (name.includes("nooutput") || name.includes("validation")) {
    return "invalid_output";
  }
  return "provider_error";
}

/** Safe metadata for an unconfigured or failed call that used a fallback. */
export function fallbackMetadata(
  feature: AIFeature,
  error?: unknown,
): AICallMetadata {
  const provider = configuredProvider();
  const policy = FEATURE_POLICIES[feature];
  const selected = provider ? modelFor(provider, policy) : null;

  return {
    feature,
    provider: provider ?? "none",
    model: selected?.modelId ?? null,
    tier: selected?.tier ?? null,
    reasoningEffort:
      provider === "openai" ? policy.reasoningEffort : null,
    status: "fallback",
    maxRetries: MAX_RETRIES,
    errorCategory: errorCategory(error),
  };
}

/** PostHog-safe metadata: operational numbers only, never prompts or output. */
export function aiEventProperties(
  metadata: AICallMetadata,
): Record<string, unknown> {
  return {
    ai_feature: metadata.feature,
    ai_provider: metadata.provider,
    ai_model: metadata.model,
    ai_tier: metadata.tier,
    ai_reasoning_effort: metadata.reasoningEffort,
    ai_status: metadata.status,
    ai_duration_ms: metadata.durationMs,
    ai_finish_reason: metadata.finishReason,
    ai_input_tokens: metadata.inputTokens,
    ai_output_tokens: metadata.outputTokens,
    ai_reasoning_tokens: metadata.reasoningTokens,
    ai_cached_input_tokens: metadata.cachedInputTokens,
    ai_total_tokens: metadata.totalTokens,
    ai_max_retries: metadata.maxRetries,
    ai_error_category: metadata.errorCategory,
  };
}
