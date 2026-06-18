import { generateWithClaude } from "@/lib/ai/claude";
import { renderTemplate } from "@/lib/ai/templates";
import type { GenerateDocInput, GenerateDocResult } from "@/lib/ai/types";

export type { GenerateDocInput, WinForDoc } from "@/lib/ai/types";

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

// TODO(ai): add generateResumeBullets() and rewriteWin(win, tone) here, reusing
// the same provider-selection pattern, when those flows are built.
