import Anthropic from "@anthropic-ai/sdk";

import { docFormatLabel, impactCategoryLabel, writingToneLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { GenerateDocInput, WinForDoc } from "@/lib/ai/types";

// Default to a fast, capable current Claude model; overridable via env.
const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

const SYSTEM_PROMPT = `You are a careful writing assistant inside WorkProof, a private tool that helps people turn their captured work wins into clear career evidence.

Strict rules — follow all of them:
- Use ONLY the information in the provided wins. Never invent metrics, numbers, percentages, company names, dates, job titles, or outcomes.
- If a win has no measurable result, describe it qualitatively and, where it would help, add a short bracketed nudge such as "[add exact figure if available]". Never fabricate the figure itself.
- Write in the first person ("I led…", "I improved…").
- Help the person advocate for themselves credibly — confident but never arrogant or hype-y. Avoid clichés like "10x" or "rockstar".
- Output GitHub-flavored Markdown only. Do not add any preamble, commentary, or sign-off outside the document itself.`;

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
        "1. **Executive summary** — a short paragraph.",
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
    `Win ${index + 1}:`,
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

  return [
    `Produce a ${docFormatLabel(input.format)} in a ${writingToneLabel(
      input.tone,
    )} tone.`,
    "",
    `Document title: ${input.title}`,
    `Author: ${authorBits || "not specified"}`,
    `Period covered: ${range}`,
    "",
    formatSections(input.format),
    "",
    "Use only these wins as your source material:",
    "",
    input.wins.map(serializeWin).join("\n\n"),
  ].join("\n");
}

export async function generateWithClaude(
  input: GenerateDocInput,
): Promise<string> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(input) }],
  });

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  if (!text) throw new Error("Empty response from AI provider");
  return text;
}
