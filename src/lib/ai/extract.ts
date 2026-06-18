import { IMPACT_CATEGORY_VALUES } from "@/lib/constants";
import {
  AI_MODEL,
  createAnthropic,
  parseJsonObject,
  textFromMessage,
} from "@/lib/ai/provider";
import type { ExtractedWin } from "@/lib/ai/types";

/**
 * Quick Capture: turn a person's rough note (a Slack message, standup line, PR
 * description, brain-dump) into one structured win draft. Like the rest of the
 * AI layer, it is grounded ONLY in what the text says — it never invents a
 * metric, name, or outcome. A deterministic `heuristicExtract` covers the
 * no-API-key case.
 */

const SYSTEM_PROMPT = `You convert a person's rough note about something they did at work into ONE structured "win" for their private career log.

Strict rules — follow all of them:
- Use ONLY what the note says. Never invent metrics, numbers, percentages, names, dates, job titles, or outcomes.
- If there is no measurable result in the note, leave impactMetric as "" — do not fabricate one.
- Write title, situation, action, result, and impactSummary in the first person, concisely.
- impactCategory MUST be one of the allowed values; if unsure, use "other".
- Respond with a SINGLE JSON object and nothing else — no prose, no code fences.`;

function buildPrompt(text: string): string {
  return [
    `Allowed impactCategory values: ${IMPACT_CATEGORY_VALUES.join(", ")}.`,
    "",
    'Return JSON with exactly these fields. Use "" for unknown strings; skills and peopleInvolved are arrays of short strings:',
    '{"title":"","situation":"","action":"","result":"","impactSummary":"","impactCategory":"","impactMetric":"","skills":[],"peopleInvolved":[]}',
    "",
    "Note to convert:",
    text,
  ].join("\n");
}

type RawExtract = Partial<Record<keyof ExtractedWin, unknown>>;

export async function extractWinFromText(text: string): Promise<ExtractedWin> {
  const client = createAnthropic();
  const message = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildPrompt(text) }],
  });
  return normalize(parseJsonObject<RawExtract>(textFromMessage(message)), text);
}

/** No-network fallback: keep the note, let the person structure it themselves. */
export function heuristicExtract(text: string): ExtractedWin {
  const clean = text.trim();
  return {
    title: firstSentence(clean).slice(0, 160),
    situation: clean,
    action: "",
    result: "",
    impactSummary: "",
    impactCategory: "other",
    impactMetric: "",
    skills: [],
    peopleInvolved: [],
  };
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

function validCategory(value: unknown): string {
  const candidate = asString(value);
  return (IMPACT_CATEGORY_VALUES as readonly string[]).includes(candidate)
    ? candidate
    : "other";
}

function normalize(raw: RawExtract, fallbackText: string): ExtractedWin {
  return {
    title: (asString(raw.title) || firstSentence(fallbackText)).slice(0, 160),
    situation: asString(raw.situation),
    action: asString(raw.action),
    result: asString(raw.result),
    impactSummary: asString(raw.impactSummary).slice(0, 280),
    impactCategory: validCategory(raw.impactCategory),
    impactMetric: asString(raw.impactMetric),
    skills: asArray(raw.skills),
    peopleInvolved: asArray(raw.peopleInvolved),
  };
}
