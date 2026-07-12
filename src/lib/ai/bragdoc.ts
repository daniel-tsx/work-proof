import { generateText } from "ai";

import { docFormatLabel, impactCategoryLabel, writingToneLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import {
  prepareAICall,
  type AIFeature,
  type AIProviderResult,
} from "@/lib/ai/provider";
import { sourceDataPrompt, UNTRUSTED_SOURCE_RULE } from "@/lib/ai/prompt-safety";
import type { GenerateDocInput, WinForDoc } from "@/lib/ai/types";

const SYSTEM_PROMPT = `You are a careful writing assistant that helps a person turn the work they've recorded into clear, credible career evidence — a document they will send to their manager or use in a performance review.

Strict rules — follow all of them:
- Use ONLY the information in the provided accomplishments. Never invent metrics, numbers, percentages, company names, dates, job titles, or outcomes.
- If something has no measurable result, describe it qualitatively and, where it would help, add a short bracketed nudge such as "[add exact figure if available]". Never fabricate the figure itself.
- Write natural, professional first-person prose, as the person speaking about their own work ("I led…", "I improved…", "Over the first half of 2026, I…").
- Write for the reader — a manager or reviewer. This is their document, not a report about an app: NEVER mention any tool or product, and never use tracking language like "wins", "captured", "logged", "entries", or counts of items ("8 wins"). Describe the work and its impact directly.
- Be confident but never arrogant or hype-y. Avoid clichés like "10x" or "rockstar".
- Output GitHub-flavored Markdown only. Do not add any preamble, commentary, or sign-off outside the document itself.
- ${UNTRUSTED_SOURCE_RULE}`;

function formatSections(format: GenerateDocInput["format"]): string {
  switch (format) {
    case "resume-bullets":
      return "Produce a single list of concise, outcome-first resume bullets (one per meaningful win). Lead with a strong action verb. No headings other than the title.";
    case "linkedin-highlights":
      return "Produce a short list of work highlights suitable for a public profile. Keep each highlight to one or two lines.";
    case "status-update":
      return "Produce a brief recap grouped by theme, suitable for a manager or team update. Keep it skimmable.";
    case "manager-1-1":
      return "Produce concise talking points to bring to a 1:1: a short summary, then bullets grouped by theme, and a couple of items worth discussing.";
    case "raise-notes":
      return "Produce talking points for a compensation conversation: a short summary of scope and impact, then evidence-backed bullets. Keep it factual.";
    case "promotion-packet":
    case "performance-review":
    default:
      return [
        "Structure the document with these sections:",
        "1. **Executive summary** — a short first-person paragraph that opens with the period (e.g. \"Over the first half of 2026, I…\") and summarizes the themes and impact of the work. Do not state a count of items.",
        "2. **Key accomplishments** — evidence-backed bullets.",
        "3. **Impact by category** — grouped by the categories present.",
        "4. **Skills demonstrated** — a short list.",
        "5. **Suggested self-review wording** — a few first-person phrasings.",
        "6. **Resume bullets (optional)** — concise outcome-first bullets.",
      ].join("\n");
  }
}

function serializeWin(win: WinForDoc, index: number): string {
  const lines = [
    `Accomplishment ${index + 1}:`,
    `- Title: ${win.title}`,
    `- Date: ${formatDate(win.winDate)}`,
    `- Category: ${impactCategoryLabel(win.impactCategory)}`,
  ];
  if (win.projectName) lines.push(`- Project: ${win.projectName}`);
  if (win.impactSummary) lines.push(`- Summary: ${win.impactSummary}`);
  if (win.situation) lines.push(`- Situation: ${win.situation}`);
  if (win.action) lines.push(`- What they did: ${win.action}`);
  if (win.result) lines.push(`- Why it mattered: ${win.result}`);
  lines.push(`- Metric/outcome: ${win.impactMetric || "none provided"}`);
  if (win.skills.length) lines.push(`- Skills: ${win.skills.join(", ")}`);
  if (win.peopleInvolved.length)
    lines.push(`- People/teams: ${win.peopleInvolved.join(", ")}`);
  return lines.join("\n");
}

function buildUserPrompt(input: GenerateDocInput): string {
  const authorBits = [
    input.author.name,
    input.author.role,
    input.author.company,
  ]
    .filter(Boolean)
    .join(", ");

  const range =
    input.dateRange?.from || input.dateRange?.to
      ? `${formatDate(input.dateRange.from ?? "")} – ${formatDate(
          input.dateRange.to ?? "",
        )}`
      : "not specified";

  const task = [
    `Produce a ${docFormatLabel(input.format)} in a ${writingToneLabel(
      input.tone,
    )} tone.`,
    formatSections(input.format),
  ].join("\n");

  return sourceDataPrompt(task, {
    documentTitle: input.title,
    author: authorBits || "not specified",
    periodCovered: range,
    accomplishments: input.wins.map(serializeWin),
  });
}

export function documentAIFeature(
  format: GenerateDocInput["format"],
): AIFeature {
  return format === "performance-review" || format === "promotion-packet"
    ? "career-packet"
    : "brag-doc";
}

export async function generateDoc(
  input: GenerateDocInput,
): Promise<AIProviderResult<string>> {
  const call = prepareAICall(documentAIFeature(input.format));
  const result = await generateText({
    ...call.settings,
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(input),
  });

  const trimmed = result.text.trim();
  if (!trimmed) throw new Error("Empty response from AI provider");
  return { value: trimmed, metadata: call.metadata(result) };
}
