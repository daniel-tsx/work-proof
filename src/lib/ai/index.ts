import { generateWithClaude } from "@/lib/ai/claude";
import { extractWinFromText, heuristicExtract } from "@/lib/ai/extract";
import { analyzeReadinessWithClaude, rulesReadiness } from "@/lib/ai/readiness";
import { coachWithClaude, rulesCoach } from "@/lib/ai/strengthen";
import { renderTemplate } from "@/lib/ai/templates";
import type {
  CoachResult,
  ExtractedWin,
  GenerateDocInput,
  GenerateDocResult,
  ReadinessInput,
  ReadinessResult,
  WinForCoach,
} from "@/lib/ai/types";

export type {
  CoachResult,
  CompetencyDef,
  ExtractedWin,
  GenerateDocInput,
  ReadinessInput,
  ReadinessResult,
  WinForCoach,
  WinForDoc,
  WinForReadiness,
} from "@/lib/ai/types";

/**
 * Generates a career document from a set of wins.
 *
 * Provider selection is isolated here: when `ANTHROPIC_API_KEY` is set we use
 * Claude; otherwise (or if the call fails) we fall back to deterministic,
 * no-network template generation. Both paths are grounded only in the user's
 * own wins.
 */
export async function generateBragDoc(
  input: GenerateDocInput,
): Promise<GenerateDocResult> {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      const content = await generateWithClaude(input);
      return { content, source: "ai" };
    } catch (error) {
      console.error("[ai] Claude generation failed, using template:", error);
    }
  }

  return { content: renderTemplate(input), source: "template" };
}

export type DraftWinResult = {
  draft: ExtractedWin;
  source: "ai" | "heuristic";
};

/**
 * Quick Capture: draft a structured win from freeform text. Uses Claude when
 * `ANTHROPIC_API_KEY` is set and falls back to a deterministic heuristic
 * otherwise. Both paths only restate the user's own words.
 */
export async function draftWinFromText(text: string): Promise<DraftWinResult> {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return { draft: await extractWinFromText(text), source: "ai" };
    } catch (error) {
      console.error("[ai] win extraction failed, using heuristic:", error);
    }
  }

  return { draft: heuristicExtract(text), source: "heuristic" };
}

export type CoachWinResult = {
  coaching: CoachResult;
  source: "ai" | "rules";
};

/**
 * Coach a single win: sharpen the summary, tighten STAR, and flag gaps. Uses
 * Claude when keyed and a deterministic rules pass otherwise. Both only restate
 * the user's own content — suggestions never invent figures.
 */
export async function coachWin(win: WinForCoach): Promise<CoachWinResult> {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return { coaching: await coachWithClaude(win), source: "ai" };
    } catch (error) {
      console.error("[ai] win coaching failed, using rules:", error);
    }
  }

  return { coaching: rulesCoach(win), source: "rules" };
}

export type ReadinessAnalysis = {
  readiness: ReadinessResult;
  source: "ai" | "rules";
};

/**
 * Promotion readiness: assess how well the user's wins cover the competencies
 * for a target track + level. Uses Claude when keyed and a deterministic
 * category-mapping otherwise. Both are grounded only in the user's own wins.
 */
export async function analyzeReadiness(
  input: ReadinessInput,
): Promise<ReadinessAnalysis> {
  if (process.env.ANTHROPIC_API_KEY) {
    try {
      return { readiness: await analyzeReadinessWithClaude(input), source: "ai" };
    } catch (error) {
      console.error("[ai] readiness analysis failed, using rules:", error);
    }
  }

  return { readiness: rulesReadiness(input), source: "rules" };
}
