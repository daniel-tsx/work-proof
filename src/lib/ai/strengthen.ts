import { generateText, Output } from "ai";
import { z } from "zod";

import { impactCategoryLabel } from "@/lib/constants";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import { sourceDataPrompt, UNTRUSTED_SOURCE_RULE } from "@/lib/ai/prompt-safety";
import type { CoachResult, WinForCoach } from "@/lib/ai/types";

/**
 * AI coaching for a single win: sharpen the summary, tighten the STAR narrative,
 * and flag what's missing — grounded only in what the user wrote. It never
 * invents a metric; where a figure is absent it asks for one. A rules-based
 * fallback (`rulesCoach`) covers the no-API-key case.
 */

const SYSTEM_PROMPT = `You are a careful writing coach inside Cookd. You help a person make ONE captured work "win" stronger as career evidence.

Strict rules — follow all of them:
- Use ONLY the information given. Never invent metrics, numbers, percentages, names, dates, or outcomes. If a figure is missing, ask for it in "questions" — do not make one up.
- "suggestedSummary": a sharper first-person one-line summary (max ~240 chars) built only from the given content. Use "" if there's nothing to summarize.
- "starRewrite": tighten situation/action/result into crisp first-person sentences. Keep "" where the source field is empty.
- "missing": short, concrete gaps (e.g. "No measurable outcome", "Doesn't name who benefited", "Passive phrasing — lead with a strong verb").
- "questions": 2-4 specific questions whose answers would strengthen the evidence.
- ${UNTRUSTED_SOURCE_RULE}`;

function serializeWin(win: WinForCoach): string {
  const lines = [
    `Title: ${win.title}`,
    `Category: ${impactCategoryLabel(win.impactCategory)}`,
    `Summary: ${win.impactSummary || "(none)"}`,
    `Situation: ${win.situation || "(none)"}`,
    `Action: ${win.action || "(none)"}`,
    `Result: ${win.result || "(none)"}`,
    `Metric/outcome: ${win.impactMetric || "(none)"}`,
    `Skills: ${win.skills.join(", ") || "(none)"}`,
    `People/teams: ${win.peopleInvolved.join(", ") || "(none)"}`,
  ];
  return lines.join("\n");
}

function buildPrompt(win: WinForCoach): string {
  return sourceDataPrompt("Critique and strengthen this win.", serializeWin(win));
}

const coachSchema = z.object({
  suggestedSummary: z.string(),
  starRewrite: z.object({
    situation: z.string(),
    action: z.string(),
    result: z.string(),
  }),
  missing: z.array(z.string()),
  questions: z.array(z.string()),
});

type RawCoach = z.infer<typeof coachSchema>;

export async function coachWithAI(
  win: WinForCoach,
): Promise<AIProviderResult<CoachResult>> {
  const call = prepareAICall("strengthen-win");
  const result = await generateText({
    ...call.settings,
    output: Output.object({ schema: coachSchema }),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(win),
  });
  return {
    value: normalize(result.output),
    metadata: call.metadata(result),
  };
}

/** Deterministic, no-network coaching: gap checklist + strengthening questions. */
export function rulesCoach(win: WinForCoach): CoachResult {
  const missing: string[] = [];
  const questions: string[] = [];

  if (!win.impactMetric?.trim()) {
    missing.push("No measurable outcome — add a number, %, range, or before/after.");
    questions.push("What was the measurable result? Even an approximate range helps.");
  }
  if (!win.result?.trim()) {
    missing.push("Doesn't say what changed or who benefited.");
    questions.push("Who benefited from this, and how?");
  }
  if (!win.impactSummary?.trim()) {
    missing.push("No one-line summary you could paste into a review.");
  }
  if (win.peopleInvolved.length === 0) {
    missing.push("No people or teams named — collaboration is easy to overlook.");
    questions.push("Who did you work with or unblock?");
  }
  if (win.skills.length === 0) {
    missing.push("No skills listed — name what this win demonstrates.");
  }
  if (questions.length === 0) {
    questions.push("What would have happened if you hadn't done this?");
  }

  const suggestedSummary =
    win.impactSummary?.trim() ||
    win.result?.trim() ||
    win.action?.trim() ||
    "";

  return {
    suggestedSummary,
    starRewrite: {
      situation: win.situation?.trim() ?? "",
      action: win.action?.trim() ?? "",
      result: win.result?.trim() ?? "",
    },
    missing,
    questions,
  };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : [];
}

function normalize(raw: RawCoach): CoachResult {
  return {
    suggestedSummary: asString(raw.suggestedSummary).slice(0, 280),
    starRewrite: {
      situation: asString(raw.starRewrite?.situation),
      action: asString(raw.starRewrite?.action),
      result: asString(raw.starRewrite?.result),
    },
    missing: asStringArray(raw.missing),
    questions: asStringArray(raw.questions),
  };
}
