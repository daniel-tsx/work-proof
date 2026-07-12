import { generateText, Output } from "ai";
import { z } from "zod";

import {
  IMPACT_CATEGORY_VALUES,
  LEARNING_SOURCE_TYPE_VALUES,
} from "@/lib/constants";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import { sourceDataPrompt, UNTRUSTED_SOURCE_RULE } from "@/lib/ai/prompt-safety";
import type { CaptureDraft } from "@/lib/ai/types";

/**
 * Universal Capture: sort one blob of messy work notes into separate, typed
 * drafts — wins, goals, and learning entries — for the user to review before
 * anything is saved. Same strict no-fabrication grounding as the other capture
 * flows (see `extract.ts` / `backfill.ts`). A deterministic `heuristicCapture`
 * covers the no-API-key case.
 */

// Bound the output (and cost): merge the least significant items past this.
const MAX_ITEMS = 15;

const SYSTEM_PROMPT = `You sort a person's messy work notes into separate, structured items for their private career log. Each item is exactly one of: a "win" (something they accomplished), a "goal" (something they want to achieve), or a "learning" (something they learned or a skill they grew).

Strict rules — follow all of them:
- Split the notes into DISTINCT items — one per accomplishment, goal, or lesson. If two sentences describe the same thing, keep them as one item. If the notes describe only one thing, return exactly one item.
- Classify each item's "type" as "win", "goal", or "learning". If something doesn't clearly fit, treat it as a "win".
- Use ONLY what the notes say. Never invent metrics, numbers, percentages, names, dates, target dates, job titles, sources, or outcomes.
- Leave any field you can't fill as "" (empty string). Never fabricate a value to fill it.
- Write titles and prose in the first person, concisely.
- impactCategory MUST be one of the allowed win categories; if unsure use "other". sourceType MUST be one of the allowed learning sources; if unsure use "other".
- Return at most ${MAX_ITEMS} items — merge the least significant if there would be more.
- ${UNTRUSTED_SOURCE_RULE}`;

function buildPrompt(text: string): string {
  return sourceDataPrompt(
    'Sort the notes. Use "" for unknown strings; skills and peopleInvolved are arrays of short strings.',
    {
      notes: text,
      allowedImpactCategories: IMPACT_CATEGORY_VALUES,
      allowedLearningSourceTypes: LEARNING_SOURCE_TYPE_VALUES,
    },
  );
}

// One flat item schema (rather than a discriminated union) keeps structured
// output reliable across models; unused fields per type just stay "".
const captureItemSchema = z.object({
  type: z.enum(["win", "goal", "learning"]),
  title: z.string(),
  // win
  situation: z.string(),
  action: z.string(),
  result: z.string(),
  impactSummary: z.string(),
  impactCategory: z.string(),
  impactMetric: z.string(),
  peopleInvolved: z.array(z.string()),
  skills: z.array(z.string()),
  // goal
  description: z.string(),
  successMetric: z.string(),
  targetDate: z.string(),
  // learning
  skill: z.string(),
  sourceType: z.string(),
  summary: z.string(),
  lesson: z.string(),
  nextStep: z.string(),
});

type RawCaptureItem = z.infer<typeof captureItemSchema>;

const captureObjectSchema = z.object({
  items: z.array(captureItemSchema).max(MAX_ITEMS),
});

export async function extractCaptureItems(
  text: string,
): Promise<AIProviderResult<CaptureDraft[]>> {
  const call = prepareAICall("universal-capture");
  const result = await generateText({
    ...call.settings,
    output: Output.object({ schema: captureObjectSchema }),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(text),
  });
  return {
    value: result.output.items.slice(0, MAX_ITEMS).map(normalizeItem),
    metadata: call.metadata(result),
  };
}

/**
 * No-network fallback: split the notes into chunks, classify each by simple
 * keyword cues, and keep the chunk text in the relevant field. Never fabricates
 * — it only restates what the user wrote.
 */
export function heuristicCapture(text: string): CaptureDraft[] {
  return splitChunks(text).slice(0, MAX_ITEMS).map(heuristicItem);
}

const GOAL_RE =
  /\b(goal|objective|aim to|aiming to|want to|plan to|planning to|hope to|target|aspire|by (q[1-4]|next|the end of|end of)|i will|i'll|deadline)\b/i;
const LEARNING_RE =
  /\b(learn(ed|ing|t)?|course|read|book|stud(y|ied|ying)|workshop|tutorial|certif|webinar|mentor(ed|ship)?)\b/i;

function heuristicItem(chunk: string): CaptureDraft {
  const title = firstSentence(chunk).slice(0, 160);
  if (GOAL_RE.test(chunk)) {
    return {
      kind: "goal",
      title,
      description: chunk,
      successMetric: "",
      targetDate: "",
      skills: [],
    };
  }
  if (LEARNING_RE.test(chunk)) {
    return {
      kind: "learning",
      title,
      skill: "",
      sourceType: "other",
      summary: chunk,
      lesson: "",
      nextStep: "",
    };
  }
  return {
    kind: "win",
    title,
    impactSummary: "",
    impactCategory: "other",
    impactMetric: "",
    situation: chunk,
    action: "",
    result: "",
    skills: [],
    peopleInvolved: [],
  };
}

function normalizeItem(raw: RawCaptureItem): CaptureDraft {
  const title = (
    asString(raw.title) ||
    firstSentence(asString(raw.situation) || asString(raw.summary) || asString(raw.description))
  ).slice(0, 160);

  if (raw.type === "goal") {
    return {
      kind: "goal",
      title,
      description: asString(raw.description),
      successMetric: asString(raw.successMetric).slice(0, 280),
      targetDate: asString(raw.targetDate),
      skills: asArray(raw.skills),
    };
  }

  if (raw.type === "learning") {
    return {
      kind: "learning",
      title,
      skill: asString(raw.skill),
      sourceType: validFrom(LEARNING_SOURCE_TYPE_VALUES, raw.sourceType, "other"),
      summary: asString(raw.summary),
      lesson: asString(raw.lesson),
      nextStep: asString(raw.nextStep),
    };
  }

  return {
    kind: "win",
    title,
    impactSummary: asString(raw.impactSummary).slice(0, 280),
    impactCategory: validFrom(IMPACT_CATEGORY_VALUES, raw.impactCategory, "other"),
    impactMetric: asString(raw.impactMetric),
    situation: asString(raw.situation),
    action: asString(raw.action),
    result: asString(raw.result),
    skills: asArray(raw.skills),
    peopleInvolved: asArray(raw.peopleInvolved),
  };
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

function firstSentence(text: string): string {
  const stop = text.search(/[.!?\n]/);
  return (stop === -1 ? text : text.slice(0, stop)).trim() || text;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : [];
}

function validFrom(
  values: readonly string[],
  value: unknown,
  fallback: string,
): string {
  const candidate = asString(value);
  return values.includes(candidate) ? candidate : fallback;
}
