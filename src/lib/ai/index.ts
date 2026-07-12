import { extractWinsFromText, heuristicSplit } from "@/lib/ai/backfill";
import { documentAIFeature, generateDoc } from "@/lib/ai/bragdoc";
import { extractCaptureItems, heuristicCapture } from "@/lib/ai/capture";
import { extractWinFromText, heuristicExtract } from "@/lib/ai/extract";
import {
  analyzeGoalEvidenceWithAI,
  rulesGoalEvidence,
} from "@/lib/ai/goal-evidence";
import { generateGoalSummaryDoc, templateGoalSummary } from "@/lib/ai/goal-summary";
import {
  rulesLearningSynthesis,
  synthesizeLearningWithAI,
} from "@/lib/ai/learning-synthesis";
import {
  fallbackMetadata,
  isAIEnabled,
  type AICallMetadata,
} from "@/lib/ai/provider";
import { analyzeReadinessWithAI, rulesReadiness } from "@/lib/ai/readiness";
import { coachWithAI, rulesCoach } from "@/lib/ai/strengthen";
import { renderTemplate } from "@/lib/ai/templates";
import type {
  CaptureDraft,
  CoachResult,
  ExtractedWin,
  GenerateDocInput,
  GenerateDocResult,
  GoalEvidenceInput,
  GoalEvidenceResult,
  GoalSummaryInput,
  LearningSynthesisInput,
  LearningSynthesisResult,
  ReadinessInput,
  ReadinessResult,
  WinForCoach,
} from "@/lib/ai/types";

export type {
  CaptureDraft,
  CaptureGoalDraft,
  CaptureLearningDraft,
  CaptureWinDraft,
  CoachResult,
  CompetencyDef,
  ExtractedWin,
  GenerateDocInput,
  GoalEvidenceInput,
  GoalEvidenceResult,
  GoalForAI,
  GoalSummaryInput,
  LearningForAI,
  LearningSynthesisInput,
  LearningSynthesisResult,
  ReadinessInput,
  ReadinessResult,
  WinForCoach,
  WinForDoc,
  WinForReadiness,
} from "@/lib/ai/types";
export { aiEventProperties } from "@/lib/ai/provider";
export type { AICallMetadata, AIFeature } from "@/lib/ai/provider";

function logFallback(feature: Parameters<typeof fallbackMetadata>[0], error: unknown) {
  const metadata = fallbackMetadata(feature, error);
  console.error("[ai] provider call failed; using deterministic fallback", {
    feature: metadata.feature,
    provider: metadata.provider,
    model: metadata.model,
    errorCategory: metadata.errorCategory,
  });
  return metadata;
}

/**
 * Generates a career document from a set of wins.
 *
 * Provider selection is isolated here: when a provider key is set we use the
 * selected model; otherwise (or if the call fails) we fall back to deterministic,
 * no-network template generation. Both paths are grounded only in the user's
 * own wins.
 */
export async function generateBragDoc(
  input: GenerateDocInput,
): Promise<GenerateDocResult> {
  const feature = documentAIFeature(input.format);
  if (isAIEnabled()) {
    try {
      const { value: content, metadata } = await generateDoc(input);
      return { content, source: "ai", metadata };
    } catch (error) {
      return {
        content: renderTemplate(input),
        source: "template",
        metadata: logFallback(feature, error),
      };
    }
  }

  return {
    content: renderTemplate(input),
    source: "template",
    metadata: fallbackMetadata(feature),
  };
}

export type DraftWinResult = {
  draft: ExtractedWin;
  source: "ai" | "heuristic";
  metadata: AICallMetadata;
};

/**
 * Quick Capture: draft a structured win from freeform text. Uses the selected
 * provider when keyed and a deterministic heuristic otherwise. Both paths
 * only restate the user's own words.
 */
export async function draftWinFromText(text: string): Promise<DraftWinResult> {
  if (isAIEnabled()) {
    try {
      const { value: draft, metadata } = await extractWinFromText(text);
      return { draft, source: "ai", metadata };
    } catch (error) {
      return {
        draft: heuristicExtract(text),
        source: "heuristic",
        metadata: logFallback("quick-capture", error),
      };
    }
  }

  return {
    draft: heuristicExtract(text),
    source: "heuristic",
    metadata: fallbackMetadata("quick-capture"),
  };
}

export type DraftWinsResult = {
  drafts: ExtractedWin[];
  source: "ai" | "heuristic";
  metadata: AICallMetadata;
};

/**
 * Backfill: split one freeform recap of a whole period into several structured
 * win drafts. Uses the selected provider when keyed and a deterministic chunk-split otherwise.
 * Both only restate the user's own words — nothing is persisted here.
 */
export async function draftWinsFromText(text: string): Promise<DraftWinsResult> {
  if (isAIEnabled()) {
    try {
      const { value: drafts, metadata } = await extractWinsFromText(text);
      return { drafts, source: "ai", metadata };
    } catch (error) {
      return {
        drafts: heuristicSplit(text),
        source: "heuristic",
        metadata: logFallback("backfill", error),
      };
    }
  }

  return {
    drafts: heuristicSplit(text),
    source: "heuristic",
    metadata: fallbackMetadata("backfill"),
  };
}

export type DraftCaptureResult = {
  drafts: CaptureDraft[];
  source: "ai" | "heuristic";
  metadata: AICallMetadata;
};

/**
 * Universal Capture: sort one blob of messy notes into typed drafts (wins,
 * goals, learning entries). Uses the selected provider when keyed and a deterministic
 * keyword-classified chunk-split otherwise. Both only restate the user's own
 * words — nothing is persisted here.
 */
export async function draftCaptureItems(
  text: string,
): Promise<DraftCaptureResult> {
  if (isAIEnabled()) {
    try {
      const { value: drafts, metadata } = await extractCaptureItems(text);
      return { drafts, source: "ai", metadata };
    } catch (error) {
      return {
        drafts: heuristicCapture(text),
        source: "heuristic",
        metadata: logFallback("universal-capture", error),
      };
    }
  }

  return {
    drafts: heuristicCapture(text),
    source: "heuristic",
    metadata: fallbackMetadata("universal-capture"),
  };
}

export type CoachWinResult = {
  coaching: CoachResult;
  source: "ai" | "rules";
  metadata: AICallMetadata;
};

/**
 * Coach a single win: sharpen the summary, tighten STAR, and flag gaps. Uses
 * the selected provider when keyed and a deterministic rules pass otherwise. Both only restate
 * the user's own content — suggestions never invent figures.
 */
export async function coachWin(win: WinForCoach): Promise<CoachWinResult> {
  if (isAIEnabled()) {
    try {
      const { value: coaching, metadata } = await coachWithAI(win);
      return { coaching, source: "ai", metadata };
    } catch (error) {
      return {
        coaching: rulesCoach(win),
        source: "rules",
        metadata: logFallback("strengthen-win", error),
      };
    }
  }

  return {
    coaching: rulesCoach(win),
    source: "rules",
    metadata: fallbackMetadata("strengthen-win"),
  };
}

export type GoalEvidenceAnalysis = {
  evidence: GoalEvidenceResult;
  source: "ai" | "rules";
  metadata: AICallMetadata;
};

/**
 * Goal-evidence analysis (Pro): assess how well a goal's linked wins evidence
 * it. Uses the selected provider when keyed and a deterministic count-based read otherwise.
 * Both are grounded only in the goal and wins provided.
 */
export async function analyzeGoalEvidence(
  input: GoalEvidenceInput,
): Promise<GoalEvidenceAnalysis> {
  if (isAIEnabled()) {
    try {
      const { value: evidence, metadata } = await analyzeGoalEvidenceWithAI(input);
      return { evidence, source: "ai", metadata };
    } catch (error) {
      return {
        evidence: rulesGoalEvidence(input),
        source: "rules",
        metadata: logFallback("goal-evidence", error),
      };
    }
  }

  return {
    evidence: rulesGoalEvidence(input),
    source: "rules",
    metadata: fallbackMetadata("goal-evidence"),
  };
}

export type GoalSummaryResult = {
  content: string;
  source: "ai" | "template";
  metadata: AICallMetadata;
};

/**
 * Goal/review summary (Pro): a review-ready Markdown summary of a goal's
 * progress. Uses the selected provider when keyed and a deterministic template otherwise. Both
 * are grounded only in the goal's own linked wins and learning.
 */
export async function generateGoalSummary(
  input: GoalSummaryInput,
): Promise<GoalSummaryResult> {
  if (isAIEnabled()) {
    try {
      const { value: content, metadata } = await generateGoalSummaryDoc(input);
      return { content, source: "ai", metadata };
    } catch (error) {
      return {
        content: templateGoalSummary(input),
        source: "template",
        metadata: logFallback("goal-summary", error),
      };
    }
  }

  return {
    content: templateGoalSummary(input),
    source: "template",
    metadata: fallbackMetadata("goal-summary"),
  };
}

export type LearningSynthesis = {
  synthesis: LearningSynthesisResult;
  source: "ai" | "rules";
  metadata: AICallMetadata;
};

/**
 * Learning-to-skill synthesis (Pro): turn a person's learning notes for one
 * skill into a review/resume-ready skill-growth statement. Uses the selected provider when
 * keyed and a deterministic restatement otherwise. Both are grounded only in the
 * user's own learning entries and linked wins.
 */
export async function synthesizeLearning(
  input: LearningSynthesisInput,
): Promise<LearningSynthesis> {
  if (isAIEnabled()) {
    try {
      const { value: synthesis, metadata } = await synthesizeLearningWithAI(input);
      return { synthesis, source: "ai", metadata };
    } catch (error) {
      return {
        synthesis: rulesLearningSynthesis(input),
        source: "rules",
        metadata: logFallback("learning-synthesis", error),
      };
    }
  }

  return {
    synthesis: rulesLearningSynthesis(input),
    source: "rules",
    metadata: fallbackMetadata("learning-synthesis"),
  };
}

export type ReadinessAnalysis = {
  readiness: ReadinessResult;
  source: "ai" | "rules";
  metadata: AICallMetadata;
};

/**
 * Promotion readiness: assess how well the user's wins cover the competencies
 * for a target track + level. Uses the selected provider when keyed and a deterministic
 * category-mapping otherwise. Both are grounded only in the user's own wins.
 */
export async function analyzeReadiness(
  input: ReadinessInput,
): Promise<ReadinessAnalysis> {
  if (isAIEnabled()) {
    try {
      const { value: readiness, metadata } = await analyzeReadinessWithAI(input);
      return { readiness, source: "ai", metadata };
    } catch (error) {
      return {
        readiness: rulesReadiness(input),
        source: "rules",
        metadata: logFallback("promotion-readiness", error),
      };
    }
  }

  return {
    readiness: rulesReadiness(input),
    source: "rules",
    metadata: fallbackMetadata("promotion-readiness"),
  };
}
