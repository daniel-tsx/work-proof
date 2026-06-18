import { generateWithClaude } from "@/lib/ai/claude";
import { extractWinFromText, heuristicExtract } from "@/lib/ai/extract";
import { renderTemplate } from "@/lib/ai/templates";
import type {
  ExtractedWin,
  GenerateDocInput,
  GenerateDocResult,
} from "@/lib/ai/types";

export type { ExtractedWin, GenerateDocInput, WinForDoc } from "@/lib/ai/types";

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
