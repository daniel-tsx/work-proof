import { generateText, Output } from "ai";
import { z } from "zod";

import { IMPACT_CATEGORY_VALUES } from "@/lib/constants";
import { extractSchema, heuristicExtract, normalize } from "@/lib/ai/extract";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import { sourceDataPrompt, UNTRUSTED_SOURCE_RULE } from "@/lib/ai/prompt-safety";
import type { ExtractedWin } from "@/lib/ai/types";

/**
 * Backfill: turn one freeform recap of a whole period ("here's everything I
 * remember doing since my last review") into MANY structured win drafts. Same
 * strict no-fabrication grounding as single Quick Capture (see `extract.ts`),
 * reusing the exact per-win schema and normalizer. A deterministic
 * `heuristicSplit` covers the no-API-key case.
 */

// Bound the output (and cost): merge the least significant items past this.
const MAX_WINS = 15;

const SYSTEM_PROMPT = `You convert a person's freeform recap of everything they did at work over a period into a list of separate, structured "wins" for their private career log.

Strict rules — follow all of them:
- Split the recap into DISTINCT accomplishments — one win per distinct piece of work. If two sentences describe the same accomplishment, keep them as one win. If the recap only describes one thing, return exactly one win.
- Use ONLY what the recap says. Never invent metrics, numbers, percentages, names, dates, job titles, or outcomes.
- If a win has no measurable result in the recap, leave impactMetric as "" — do not fabricate one.
- Write each title, situation, action, result, and impactSummary in the first person, concisely.
- impactCategory MUST be one of the allowed values; if unsure, use "other".
- Return at most ${MAX_WINS} wins — merge the least significant items if there would be more.
- ${UNTRUSTED_SOURCE_RULE}`;

function buildPrompt(text: string): string {
  return sourceDataPrompt(
    'Split the recap into wins. Use "" for unknown strings; skills and peopleInvolved are arrays of short strings.',
    { recap: text, allowedImpactCategories: IMPACT_CATEGORY_VALUES },
  );
}

const backfillObjectSchema = z.object({
  wins: z.array(extractSchema).max(MAX_WINS),
});

export async function extractWinsFromText(
  text: string,
): Promise<AIProviderResult<ExtractedWin[]>> {
  const call = prepareAICall("backfill");
  const result = await generateText({
    ...call.settings,
    output: Output.object({ schema: backfillObjectSchema }),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(text),
  });
  return {
    value: result.output.wins
      .slice(0, MAX_WINS)
      .map((win) => normalize(win, text)),
    metadata: call.metadata(result),
  };
}

/**
 * No-network fallback: split the recap into chunks (paragraphs, then bullet /
 * numbered lines) and keep each as a rough draft the user can structure.
 */
export function heuristicSplit(text: string): ExtractedWin[] {
  return splitChunks(text)
    .slice(0, MAX_WINS)
    .map((chunk) => heuristicExtract(chunk));
}

function splitChunks(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const byParagraph = trimmed
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (byParagraph.length > 1) return byParagraph;

  const byBullet = trimmed
    .split(/\n(?=\s*(?:[-*•]|\d+[.)])\s+)/)
    .map((s) => s.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim())
    .filter(Boolean);
  return byBullet.length > 1 ? byBullet : [trimmed];
}
