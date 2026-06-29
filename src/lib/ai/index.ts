import { extractWinsFromText, heuristicSplit } from "@/lib/ai/backfill";
import { generateDoc } from "@/lib/ai/bragdoc";
import { extractCaptureItems, heuristicCapture } from "@/lib/ai/capture";
import { extractWinFromText, heuristicExtract } from "@/lib/ai/extract";
import {
  analyzeGoalEvidenceWithGemini,
  rulesGoalEvidence,
} from "@/lib/ai/goal-evidence";
import { generateGoalSummaryDoc, templateGoalSummary } from "@/lib/ai/goal-summary";
import {
  rulesLearningSynthesis,
  synthesizeLearningWithGemini,
} from "@/lib/ai/learning-synthesis";
import { isAIEnabled } from "@/lib/ai/provider";
import { analyzeReadinessWithGemini, rulesReadiness } from "@/lib/ai/readiness";
import { coachWithGemini, rulesCoach } from "@/lib/ai/strengthen";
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

/**
 * Generates a career document from a set of wins.
 *
 * Provider selection is isolated here: when a Gemini key is set we use the
 * model; otherwise (or if the call fails) we fall back to deterministic,
 * no-network template generation. Both paths are grounded only in the user's
 * own wins.
 */
export async function generateBragDoc(
  input: GenerateDocInput,
): Promise<GenerateDocResult> {
  if (isAIEnabled()) {
    try {
      const content = await generateDoc(input);
      return { content, source: "ai" };
    } catch (error) {
      console.error("[ai] Gemini generation failed, using template:", error);
    }
  }

  return { content: renderTemplate(input), source: "template" };
}

export type DraftWinResult = {
  draft: ExtractedWin;
  source: "ai" | "heuristic";
};

/**
 * Quick Capture: draft a structured win from freeform text. Uses Gemini when a
 * key is set and falls back to a deterministic heuristic otherwise. Both paths
 * only restate the user's own words.
 */
export async function draftWinFromText(text: string): Promise<DraftWinResult> {
  if (isAIEnabled()) {
    try {
      return { draft: await extractWinFromText(text), source: "ai" };
    } catch (error) {
      console.error("[ai] win extraction failed, using heuristic:", error);
    }
  }

  return { draft: heuristicExtract(text), source: "heuristic" };
}

export type DraftWinsResult = {
  drafts: ExtractedWin[];
  source: "ai" | "heuristic";
};

/**
 * Backfill: split one freeform recap of a whole period into several structured
 * win drafts. Uses Gemini when keyed and a deterministic chunk-split otherwise.
 * Both only restate the user's own words — nothing is persisted here.
 */
export async function draftWinsFromText(text: string): Promise<DraftWinsResult> {
  if (isAIEnabled()) {
    try {
      return { drafts: await extractWinsFromText(text), source: "ai" };
    } catch (error) {
      console.error("[ai] backfill extraction failed, using heuristic:", error);
    }
  }

  return { drafts: heuristicSplit(text), source: "heuristic" };
}

export type DraftCaptureResult = {
  drafts: CaptureDraft[];
  source: "ai" | "heuristic";
};

/**
 * Universal Capture: sort one blob of messy notes into typed drafts (wins,
 * goals, learning entries). Uses Gemini when keyed and a deterministic
 * keyword-classified chunk-split otherwise. Both only restate the user's own
 * words — nothing is persisted here.
 */
export async function draftCaptureItems(
  text: string,
): Promise<DraftCaptureResult> {
  if (isAIEnabled()) {
    try {
      return { drafts: await extractCaptureItems(text), source: "ai" };
    } catch (error) {
      console.error("[ai] capture extraction failed, using heuristic:", error);
    }
  }

  return { drafts: heuristicCapture(text), source: "heuristic" };
}

export type CoachWinResult = {
  coaching: CoachResult;
  source: "ai" | "rules";
};

/**
 * Coach a single win: sharpen the summary, tighten STAR, and flag gaps. Uses
 * Gemini when keyed and a deterministic rules pass otherwise. Both only restate
 * the user's own content — suggestions never invent figures.
 */
export async function coachWin(win: WinForCoach): Promise<CoachWinResult> {
  if (isAIEnabled()) {
    try {
      return { coaching: await coachWithGemini(win), source: "ai" };
    } catch (error) {
      console.error("[ai] win coaching failed, using rules:", error);
    }
  }

  return { coaching: rulesCoach(win), source: "rules" };
}

export type GoalEvidenceAnalysis = {
  evidence: GoalEvidenceResult;
  source: "ai" | "rules";
};

/**
 * Goal-evidence analysis (Pro): assess how well a goal's linked wins evidence
 * it. Uses Gemini when keyed and a deterministic count-based read otherwise.
 * Both are grounded only in the goal and wins provided.
 */
export async function analyzeGoalEvidence(
  input: GoalEvidenceInput,
): Promise<GoalEvidenceAnalysis> {
  if (isAIEnabled()) {
    try {
      return { evidence: await analyzeGoalEvidenceWithGemini(input), source: "ai" };
    } catch (error) {
      console.error("[ai] goal evidence analysis failed, using rules:", error);
    }
  }

  return { evidence: rulesGoalEvidence(input), source: "rules" };
}

export type GoalSummaryResult = {
  content: string;
  source: "ai" | "template";
};

/**
 * Goal/review summary (Pro): a review-ready Markdown summary of a goal's
 * progress. Uses Gemini when keyed and a deterministic template otherwise. Both
 * are grounded only in the goal's own linked wins and learning.
 */
export async function generateGoalSummary(
  input: GoalSummaryInput,
): Promise<GoalSummaryResult> {
  if (isAIEnabled()) {
    try {
      return { content: await generateGoalSummaryDoc(input), source: "ai" };
    } catch (error) {
      console.error("[ai] goal summary failed, using template:", error);
    }
  }

  return { content: templateGoalSummary(input), source: "template" };
}

export type LearningSynthesis = {
  synthesis: LearningSynthesisResult;
  source: "ai" | "rules";
};

/**
 * Learning-to-skill synthesis (Pro): turn a person's learning notes for one
 * skill into a review/resume-ready skill-growth statement. Uses Gemini when
 * keyed and a deterministic restatement otherwise. Both are grounded only in the
 * user's own learning entries and linked wins.
 */
export async function synthesizeLearning(
  input: LearningSynthesisInput,
): Promise<LearningSynthesis> {
  if (isAIEnabled()) {
    try {
      return { synthesis: await synthesizeLearningWithGemini(input), source: "ai" };
    } catch (error) {
      console.error("[ai] learning synthesis failed, using rules:", error);
    }
  }

  return { synthesis: rulesLearningSynthesis(input), source: "rules" };
}

export type ReadinessAnalysis = {
  readiness: ReadinessResult;
  source: "ai" | "rules";
};

/**
 * Promotion readiness: assess how well the user's wins cover the competencies
 * for a target track + level. Uses Gemini when keyed and a deterministic
 * category-mapping otherwise. Both are grounded only in the user's own wins.
 */
export async function analyzeReadiness(
  input: ReadinessInput,
): Promise<ReadinessAnalysis> {
  if (isAIEnabled()) {
    try {
      return { readiness: await analyzeReadinessWithGemini(input), source: "ai" };
    } catch (error) {
      console.error("[ai] readiness analysis failed, using rules:", error);
    }
  }

  return { readiness: rulesReadiness(input), source: "rules" };
}
