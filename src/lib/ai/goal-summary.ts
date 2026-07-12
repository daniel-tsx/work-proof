import { generateText } from "ai";

import { impactCategoryLabel } from "@/lib/constants";
import {
  prepareAICall,
  type AIProviderResult,
} from "@/lib/ai/provider";
import type { GoalSummaryInput, WinForReadiness } from "@/lib/ai/types";

/**
 * Pro goal/review summary: a concise, review-ready Markdown progress summary for
 * one goal, grounded only in the goal plus its linked wins and learning. It
 * never invents progress, metrics, or dates. A deterministic `templateGoalSummary`
 * covers the no-API-key case.
 */

const SYSTEM_PROMPT = `You write a short, review-ready progress summary for ONE of a person's goals, for them to paste into a self-review or share with a manager.

Strict rules — follow all of them:
- Use ONLY the provided goal, wins, and learning. Never invent progress, metrics, numbers, names, dates, or outcomes.
- Write in the first person, in GitHub-flavored Markdown.
- Structure: a one-line status sentence, then a short "Progress so far" with the linked wins as evidence (bullet points), then "What's next" if there are clear gaps. Keep it tight — a few short paragraphs / bullets, not an essay.
- If there are no linked wins, say plainly that there's no captured evidence yet and suggest what to capture. Do not pad with invented detail.`;

function serializeWin(win: WinForReadiness): string {
  const parts = [win.impactSummary || win.result || win.title];
  if (win.impactMetric) parts.push(`(${win.impactMetric})`);
  return `- ${parts.join(" ")}`;
}

function buildPrompt(input: GoalSummaryInput): string {
  const { goal, linkedWins, linkedLearning } = input;
  const lines = [
    "Goal:",
    `- title: ${goal.title}`,
    `- status: ${goal.status}`,
    goal.description ? `- description: ${goal.description}` : "",
    goal.successMetric ? `- success metric: ${goal.successMetric}` : "- success metric: (none)",
    goal.targetDate ? `- target date: ${goal.targetDate}` : "",
    "",
    linkedWins.length ? "Linked wins (evidence):" : "Linked wins: (none)",
    ...linkedWins.map(serializeWin),
  ];
  if (linkedLearning.length) {
    lines.push("", "Linked learning:");
    for (const l of linkedLearning) {
      lines.push(`- ${l.title}${l.lesson ? ` — ${l.lesson}` : ""}`);
    }
  }
  return lines.filter(Boolean).join("\n");
}

export async function generateGoalSummaryDoc(
  input: GoalSummaryInput,
): Promise<AIProviderResult<string>> {
  const call = prepareAICall("goal-summary");
  const result = await generateText({
    ...call.settings,
    system: SYSTEM_PROMPT,
    prompt: buildPrompt(input),
  });
  const content = result.text.trim();
  if (!content) throw new Error("Empty response from AI provider");
  return { value: content, metadata: call.metadata(result) };
}

/** Deterministic, no-network goal summary built straight from the linked data. */
export function templateGoalSummary(input: GoalSummaryInput): string {
  const { goal, linkedWins, linkedLearning } = input;
  const lines: string[] = [`## ${goal.title}`, ""];

  if (goal.successMetric) lines.push(`**Success metric:** ${goal.successMetric}`, "");
  if (goal.description) lines.push(goal.description, "");

  if (linkedWins.length) {
    lines.push("### Progress so far", "");
    for (const w of linkedWins) {
      const detail = w.impactSummary || w.result || "";
      const metric = w.impactMetric ? ` — ${w.impactMetric}` : "";
      lines.push(`- **${w.title}**${detail ? `: ${detail}` : ""}${metric} _(${impactCategoryLabel(w.impactCategory)})_`);
    }
    lines.push("");
  } else {
    lines.push(
      "_No wins are linked to this goal yet, so there's no captured progress to summarize. Link the wins that show progress, or capture one._",
      "",
    );
  }

  if (linkedLearning.length) {
    lines.push("### Learning", "");
    for (const l of linkedLearning) {
      lines.push(`- ${l.title}${l.lesson ? ` — ${l.lesson}` : ""}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}
