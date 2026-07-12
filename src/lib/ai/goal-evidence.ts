import { generateText, Output } from "ai";
import { z } from "zod";

import { impactCategoryLabel } from "@/lib/constants";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import type {
  CompetencyCoverage,
  GoalEvidenceInput,
  GoalEvidenceResult,
  WinForReadiness,
} from "@/lib/ai/types";

/**
 * Pro goal-evidence analysis: assess how well a goal's linked wins evidence it,
 * name the gaps, and suggest next steps — grounded only in the goal and wins the
 * user provides. It never invents a metric or a win. A deterministic
 * `rulesGoalEvidence` covers the no-API-key case.
 */

const SYSTEM_PROMPT = `You are a careful career-evidence coach inside Cookd. You assess how well a person's captured "wins" support a specific goal they are working toward.

Strict rules — follow all of them:
- Use ONLY the provided goal and wins. Never invent metrics, numbers, percentages, names, dates, or outcomes.
- "assessment": one or two first-person sentences on how strong the current evidence is for this goal.
- "strength": exactly one of "strong", "some", "thin", "none" — how well the linked wins evidence the goal.
- "supportingWinIds": the subset of the provided win ids that genuinely support this goal (use [] if none). Only use ids that were provided.
- "gaps": short, concrete things missing to make the goal's evidence convincing (e.g. "No measurable outcome yet", "No win shows leadership at this scope").
- "nextSteps": concrete suggestions — wins to capture or strengthen. Keep each to one sentence.
- If there are no linked wins, set strength to "none", say the goal has no evidence yet, and suggest what to capture.`;

function serializeWin(win: WinForReadiness): string {
  const bits = [`id: ${win.id}`, `title: ${win.title}`, `category: ${impactCategoryLabel(win.impactCategory)}`];
  if (win.impactSummary) bits.push(`summary: ${win.impactSummary}`);
  if (win.result) bits.push(`result: ${win.result}`);
  if (win.impactMetric) bits.push(`metric: ${win.impactMetric}`);
  if (win.skills.length) bits.push(`skills: ${win.skills.join(", ")}`);
  return `- {${bits.join("; ")}}`;
}

function buildPrompt(input: GoalEvidenceInput): string {
  const { goal, linkedWins } = input;
  const lines = [
    "Goal:",
    `- title: ${goal.title}`,
    goal.description ? `- description: ${goal.description}` : "",
    goal.successMetric ? `- success metric: ${goal.successMetric}` : "- success metric: (none)",
    goal.targetDate ? `- target date: ${goal.targetDate}` : "",
    goal.skills.length ? `- skills: ${goal.skills.join(", ")}` : "",
    "",
    linkedWins.length
      ? "Linked wins (the evidence to assess):"
      : "Linked wins: (none — this goal has no evidence yet)",
    ...linkedWins.map(serializeWin),
  ];
  return lines.filter(Boolean).join("\n");
}

const evidenceSchema = z.object({
  assessment: z.string(),
  strength: z.enum(["strong", "some", "thin", "none"]),
  supportingWinIds: z.array(z.string()),
  gaps: z.array(z.string()),
  nextSteps: z.array(z.string()),
});

type RawEvidence = z.infer<typeof evidenceSchema>;

export async function analyzeGoalEvidenceWithAI(
  input: GoalEvidenceInput,
): Promise<AIProviderResult<GoalEvidenceResult>> {
  const call = prepareAICall("goal-evidence");
  const result = await generateText({
    ...call.settings,
    output: Output.object({ schema: evidenceSchema }),
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(input),
  });
  return {
    value: normalize(result.output, input.linkedWins),
    metadata: call.metadata(result),
  };
}

/** Deterministic, no-network goal-evidence read: based on linked-win count + metric. */
export function rulesGoalEvidence(input: GoalEvidenceInput): GoalEvidenceResult {
  const ids = input.linkedWins.map((w) => w.id);
  const strength: CompetencyCoverage =
    ids.length >= 3 ? "strong" : ids.length === 2 ? "some" : ids.length === 1 ? "thin" : "none";

  const gaps: string[] = [];
  const nextSteps: string[] = [];

  if (ids.length === 0) {
    gaps.push("No wins are linked yet — there's no evidence for this goal.");
    nextSteps.push("Link the wins that show progress toward this goal, or capture one.");
  } else if (ids.length === 1) {
    gaps.push("Only one win is linked — a single example rarely makes the case.");
    nextSteps.push("Link or capture more wins that move this goal forward.");
  }
  if (!input.goal.successMetric?.trim()) {
    gaps.push("No success metric — it's hard to prove a goal with no measurable target.");
    nextSteps.push("Add a success metric so progress is measurable.");
  }
  if (nextSteps.length === 0) {
    nextSteps.push("Keep linking the wins that prove progress as they happen.");
  }

  const assessment =
    ids.length === 0
      ? "This goal has no linked evidence yet."
      : `${ids.length} win${ids.length === 1 ? "" : "s"} linked — set an API key for a deeper, wins-aware read of how strong the evidence is.`;

  return { assessment, strength, supportingWinIds: ids, gaps, nextSteps };
}

const COVERAGE_VALUES: CompetencyCoverage[] = ["strong", "some", "thin", "none"];

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : [];
}

function normalize(raw: RawEvidence, linkedWins: WinForReadiness[]): GoalEvidenceResult {
  const validIds = new Set(linkedWins.map((w) => w.id));
  const strength = COVERAGE_VALUES.includes(raw.strength) ? raw.strength : "none";
  return {
    assessment: asString(raw.assessment).slice(0, 600),
    strength,
    supportingWinIds: asStringArray(raw.supportingWinIds).filter((id) => validIds.has(id)),
    gaps: asStringArray(raw.gaps),
    nextSteps: asStringArray(raw.nextSteps),
  };
}
