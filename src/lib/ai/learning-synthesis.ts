import { generateText, Output } from "ai";
import { z } from "zod";

import { learningSourceTypeLabel } from "@/lib/constants";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import type {
  LearningForAI,
  LearningSynthesisInput,
  LearningSynthesisResult,
  WinForReadiness,
} from "@/lib/ai/types";

/**
 * Pro learning-to-skill synthesis: turn a person's learning notes for one skill
 * into a concise, review/resume-ready statement of how the skill grew, backed by
 * the wins it produced — grounded only in what they wrote. It never invents a
 * course, metric, or outcome. A deterministic `rulesLearningSynthesis` covers
 * the no-API-key case.
 */

const SYSTEM_PROMPT = `You are a careful career-evidence coach inside Cookd. You synthesize a person's learning notes for ONE skill into a concise, review/resume-ready statement of how that skill grew — backed by the wins it produced.

Strict rules — follow all of them:
- Use ONLY the provided learning entries and wins. Never invent courses, metrics, outcomes, names, or dates.
- "skillStatement": one or two first-person sentences capturing the skill growth and how it shows up in real work. Concrete, not buzzwordy. Use "" if there's nothing to synthesize.
- "themes": short recurring themes across the learning (e.g. "distributed systems", "code review"). Use [] if unclear.
- "evidenceWinIds": the subset of the provided win ids that demonstrate the skill in practice (use [] if none). Only use ids that were provided.
- "nextSteps": concrete suggestions to keep growing the skill. Keep each to one sentence.`;

function serializeEntry(entry: LearningForAI): string {
  const bits = [`title: ${entry.title}`, `source: ${learningSourceTypeLabel(entry.sourceType)}`];
  if (entry.skill) bits.push(`skill: ${entry.skill}`);
  if (entry.summary) bits.push(`summary: ${entry.summary}`);
  if (entry.lesson) bits.push(`lesson: ${entry.lesson}`);
  if (entry.nextStep) bits.push(`next step: ${entry.nextStep}`);
  return `- {${bits.join("; ")}}`;
}

function serializeWin(win: WinForReadiness): string {
  const bits = [`id: ${win.id}`, `title: ${win.title}`];
  if (win.impactSummary) bits.push(`summary: ${win.impactSummary}`);
  if (win.result) bits.push(`result: ${win.result}`);
  if (win.skills.length) bits.push(`skills: ${win.skills.join(", ")}`);
  return `- {${bits.join("; ")}}`;
}

function buildPrompt(input: LearningSynthesisInput): string {
  const { entry, relatedEntries, linkedWins } = input;
  const lines = ["Learning entry to synthesize:", serializeEntry(entry)];
  if (relatedEntries.length) {
    lines.push("", "Other learning for the same skill:", ...relatedEntries.map(serializeEntry));
  }
  lines.push(
    "",
    linkedWins.length ? "Wins that may demonstrate the skill:" : "Linked wins: (none)",
    ...linkedWins.map(serializeWin),
  );
  return lines.join("\n");
}

const synthesisSchema = z.object({
  skillStatement: z.string(),
  themes: z.array(z.string()),
  evidenceWinIds: z.array(z.string()),
  nextSteps: z.array(z.string()),
});

type RawSynthesis = z.infer<typeof synthesisSchema>;

export async function synthesizeLearningWithAI(
  input: LearningSynthesisInput,
): Promise<AIProviderResult<LearningSynthesisResult>> {
  const call = prepareAICall("learning-synthesis");
  const result = await generateText({
    ...call.settings,
    output: Output.object({ schema: synthesisSchema }),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(input),
  });
  return {
    value: normalize(result.output, input.linkedWins),
    metadata: call.metadata(result),
  };
}

/** Deterministic, no-network synthesis: restate the lessons + link the wins. */
export function rulesLearningSynthesis(
  input: LearningSynthesisInput,
): LearningSynthesisResult {
  const { entry, relatedEntries, linkedWins } = input;
  const skill = entry.skill?.trim();

  const skillStatement = skill
    ? `I've been growing ${skill}${entry.lesson?.trim() ? ` — ${entry.lesson.trim()}` : ""}.`
    : entry.lesson?.trim() || entry.summary?.trim() || entry.title;

  const themes = [
    ...new Set(
      [skill, ...relatedEntries.map((e) => e.skill?.trim())].filter(
        (s): s is string => Boolean(s),
      ),
    ),
  ];

  const evidenceWinIds = linkedWins.map((w) => w.id);

  const nextSteps: string[] = [];
  if (entry.nextStep?.trim()) nextSteps.push(entry.nextStep.trim());
  if (evidenceWinIds.length === 0) {
    nextSteps.push("Link a win that shows this skill in practice — it turns learning into evidence.");
  }
  if (nextSteps.length === 0) {
    nextSteps.push("Keep logging what you learn and link the wins it produces.");
  }

  return { skillStatement, themes, evidenceWinIds, nextSteps };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : [];
}

function normalize(
  raw: RawSynthesis,
  linkedWins: WinForReadiness[],
): LearningSynthesisResult {
  const validIds = new Set(linkedWins.map((w) => w.id));
  return {
    skillStatement: asString(raw.skillStatement).slice(0, 600),
    themes: asStringArray(raw.themes),
    evidenceWinIds: asStringArray(raw.evidenceWinIds).filter((id) => validIds.has(id)),
    nextSteps: asStringArray(raw.nextSteps),
  };
}
