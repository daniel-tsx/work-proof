import Anthropic from "@anthropic-ai/sdk";

/**
 * Shared Anthropic provider helpers for the AI layer. Keeps model selection and
 * response parsing in one place so each flow (brag docs, win extraction,
 * coaching, readiness) stays small and consistent. The legacy brag-doc flow in
 * `claude.ts` predates this and keeps its own inline client — new flows use
 * these helpers.
 */

// Default to a fast, capable current Claude model; overridable via env.
export const AI_MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

export function createAnthropic(): Anthropic {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

/** Concatenates the text blocks of a messages response. */
export function textFromMessage(message: Anthropic.Message): string {
  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

/**
 * Parses a single JSON object out of model output, tolerating ```json fences or
 * stray prose around it. Throws if no object is present so callers can fall
 * back to a deterministic path.
 */
export function parseJsonObject<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1] : text;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object found in AI response");
  }
  return JSON.parse(raw.slice(start, end + 1)) as T;
}
