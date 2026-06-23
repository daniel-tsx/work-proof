import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { GenerateDocInput, WinForDoc } from "@/lib/ai/types";

/**
 * Deterministic, no-network fallback generator. It only ever restates the
 * user's own data — it never invents metrics, companies, or outcomes. Where a
 * win lacks a measurable result, it nudges the user to add one rather than
 * fabricating it.
 */
export function renderTemplate(input: GenerateDocInput): string {
  switch (input.format) {
    case "resume-bullets":
      return renderResumeBullets(input);
    case "linkedin-highlights":
      return renderHighlights(input);
    case "status-update":
      return renderStatusUpdate(input);
    default:
      return renderFull(input);
  }
}

function summaryOf(win: WinForDoc): string {
  return (
    win.impactSummary ||
    win.result ||
    win.action ||
    win.situation ||
    "_Add a one-line summary of what you did and why it mattered._"
  );
}

function metricSuffix(win: WinForDoc): string {
  return win.impactMetric ? ` (${win.impactMetric})` : "";
}

function contextSuffix(win: WinForDoc): string {
  const bits = [win.projectName, formatDate(win.winDate)].filter(Boolean);
  return bits.length ? ` _— ${bits.join(" · ")}_` : "";
}

function rangePhrase(input: GenerateDocInput): string {
  const from = input.dateRange?.from;
  const to = input.dateRange?.to;
  if (from && to) return `between ${formatDate(from)} and ${formatDate(to)}`;
  if (from) return `since ${formatDate(from)}`;
  if (to) return `through ${formatDate(to)}`;
  return "";
}

function byline(input: GenerateDocInput): string {
  const bits = [input.author.role, input.author.company].filter(Boolean);
  return bits.length ? `_${bits.join(" · ")}_\n\n` : "";
}

function uniqueSkills(wins: WinForDoc[]): string[] {
  const set = new Set<string>();
  for (const win of wins) for (const skill of win.skills) set.add(skill);
  return [...set];
}

function groupByCategory(wins: WinForDoc[]): Map<string, WinForDoc[]> {
  const map = new Map<string, WinForDoc[]>();
  for (const win of wins) {
    const list = map.get(win.impactCategory) ?? [];
    list.push(win);
    map.set(win.impactCategory, list);
  }
  return map;
}

function capitalize(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

/** Natural "a", "a and b", or "a, b, and c". */
function listPhrase(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function executiveSummary(input: GenerateDocInput): string {
  const categories = groupByCategory(input.wins);
  const themes = [...categories.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .map(([cat]) => impactCategoryLabel(cat).toLowerCase());
  const range = rangePhrase(input);
  const lead = range ? capitalize(range) : "Recently";

  if (themes.length === 0) {
    return `${lead}, I focused on delivering consistent, measurable impact.`;
  }
  return `${lead}, my work focused on ${listPhrase(themes)}.`;
}

function renderFull(input: GenerateDocInput): string {
  const lines: string[] = [];
  lines.push(`# ${input.title}`, "");
  lines.push(byline(input));

  lines.push("## Executive summary", "", executiveSummary(input), "");

  lines.push("## Key accomplishments", "");
  for (const win of input.wins) {
    lines.push(
      `- **${win.title}** — ${summaryOf(win)}${metricSuffix(win)}${contextSuffix(
        win,
      )}`,
    );
  }
  lines.push("");

  lines.push("## Impact by category", "");
  for (const [category, wins] of groupByCategory(input.wins)) {
    lines.push(`### ${impactCategoryLabel(category)}`, "");
    for (const win of wins) {
      lines.push(`- ${win.title}${metricSuffix(win)}`);
    }
    lines.push("");
  }

  const skills = uniqueSkills(input.wins);
  if (skills.length) {
    lines.push("## Skills demonstrated", "", skills.join(" · "), "");
  }

  lines.push("## Suggested self-review wording", "");
  for (const win of input.wins.slice(0, 5)) {
    lines.push(`- ${summaryOf(win)}${metricSuffix(win)}`);
  }
  lines.push(
    "",
    "> Tip: where a result above reads generally, add a concrete number, outcome, or quote to make it stronger.",
    "",
  );

  lines.push("## Resume bullets (optional)", "");
  for (const win of input.wins) {
    lines.push(`- ${resumeLine(win)}`);
  }
  lines.push("");

  return lines.join("\n").trim() + "\n";
}

function resumeLine(win: WinForDoc): string {
  const base = win.impactSummary || win.result || win.title;
  if (win.impactMetric) return `${base} (${win.impactMetric})`;
  return `${base}`;
}

function renderResumeBullets(input: GenerateDocInput): string {
  const lines: string[] = [`# ${input.title}`, ""];
  lines.push(
    "_Outcome-first bullets drawn from your recent work. Tighten the wording and lead with a strong verb where you can._",
    "",
  );
  for (const win of input.wins) {
    lines.push(`- ${resumeLine(win)}`);
  }
  lines.push(
    "",
    "> Where a bullet lacks a number, add one if you have it — even an approximate range is more credible than none.",
    "",
  );
  return lines.join("\n");
}

function renderHighlights(input: GenerateDocInput): string {
  const lines: string[] = [`# ${input.title}`, ""];
  for (const win of input.wins) {
    lines.push(`- ${summaryOf(win)}${metricSuffix(win)}`);
  }
  lines.push("");
  return lines.join("\n");
}

function renderStatusUpdate(input: GenerateDocInput): string {
  const lines: string[] = [`# ${input.title}`, ""];
  lines.push(byline(input));
  for (const [category, wins] of groupByCategory(input.wins)) {
    lines.push(`**${impactCategoryLabel(category)}**`, "");
    for (const win of wins) {
      lines.push(`- ${win.title} — ${summaryOf(win)}${metricSuffix(win)}`);
    }
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}
