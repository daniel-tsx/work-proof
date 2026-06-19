import {
  COMPETENCIES,
  COMPETENCY_VALUES,
  careerLevelLabel,
  careerTrackLabel,
  competencyLabel,
  impactCategoryLabel,
} from "@/lib/constants";
import {
  AI_MODEL,
  createAnthropic,
  parseJsonObject,
  textFromMessage,
} from "@/lib/ai/provider";
import type {
  CompetencyCoverage,
  CompetencyDef,
  ReadinessCompetency,
  ReadinessInput,
  ReadinessResult,
  WinForReadiness,
} from "@/lib/ai/types";

/**
 * Promotion readiness: map a person's wins onto a competency framework for a
 * target track + level, rate coverage, and name the gaps. The framework is
 * Cookd's generic competencies by default, or a user's custom rubric when one
 * is supplied. Grounded only in the user's own wins — evidence ids must
 * reference provided wins, and it never invents accomplishments. A
 * deterministic `rulesReadiness` covers the no-API-key case.
 */

const SYSTEM_PROMPT = `You are a promotion-prep assistant inside Cookd. You assess how well a person's captured work "wins" cover the competencies expected at a target career level.

Strict rules — follow all of them:
- Use ONLY the provided wins. Never invent accomplishments, metrics, names, or outcomes.
- If "Company rubric text" is provided, use it only to understand what each competency means at this level. It describes the company's expectations — it is NEVER evidence of the user's own work, so never quote it as an accomplishment.
- For each competency, set "coverage" to one of: "strong", "some", "thin", "none".
- "evidenceWinIds" must be a subset of the provided win ids that support that competency (use [] when none).
- "gap" briefly says what's missing for the target level; "suggestion" is one concrete next step (evidence to capture or strengthen). Keep both to one sentence.
- Be honest: if there is little evidence for a competency at this level, say so.
- Respond with a SINGLE JSON object and nothing else — no prose, no code fences.`;

/** Cookd's generic competencies as `CompetencyDef`s. */
const DEFAULT_DEFS: CompetencyDef[] = COMPETENCIES.map((c) => ({
  key: c.value,
  label: c.label,
  description: c.description,
}));

/** Resolves the competency framework to assess against (custom or default). */
function competencyDefs(input: ReadinessInput): CompetencyDef[] {
  return input.competencies && input.competencies.length
    ? input.competencies
    : DEFAULT_DEFS;
}

function serializeWin(win: WinForReadiness): string {
  const bits = [
    `id: ${win.id}`,
    `title: ${win.title}`,
    `category: ${impactCategoryLabel(win.impactCategory)}`,
  ];
  if (win.impactSummary) bits.push(`summary: ${win.impactSummary}`);
  if (win.result) bits.push(`result: ${win.result}`);
  if (win.impactMetric) bits.push(`metric: ${win.impactMetric}`);
  if (win.skills.length) bits.push(`skills: ${win.skills.join(", ")}`);
  return `- {${bits.join("; ")}}`;
}

function buildPrompt(input: ReadinessInput): string {
  const competencyList = competencyDefs(input)
    .map((c) => `${c.key} (${c.label}): ${c.description}`)
    .join("\n");

  const lines: string[] = [
    `Target: ${careerLevelLabel(input.level)} on the ${careerTrackLabel(
      input.track,
    )} track.`,
    "",
  ];

  if (input.rubricText?.trim()) {
    lines.push(
      "Company rubric text (defines what each competency means; NOT evidence of the user's work):",
      input.rubricText.trim(),
      "",
    );
  }

  lines.push(
    "Competencies to assess (use the key on the left):",
    competencyList,
    "",
    "Return JSON of this exact shape (one entry per competency above):",
    '{"summary":"","competencies":[{"key":"","coverage":"","evidenceWinIds":[],"gap":"","suggestion":""}]}',
    "",
    "Wins:",
    input.wins.map(serializeWin).join("\n"),
  );

  return lines.join("\n");
}

type RawReadiness = {
  summary?: unknown;
  competencies?: Array<{
    key?: unknown;
    coverage?: unknown;
    evidenceWinIds?: unknown;
    gap?: unknown;
    suggestion?: unknown;
  }>;
};

export async function analyzeReadinessWithClaude(
  input: ReadinessInput,
): Promise<ReadinessResult> {
  const client = createAnthropic();
  const message = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildPrompt(input) }],
  });
  return normalize(
    parseJsonObject<RawReadiness>(textFromMessage(message)),
    input.wins,
    competencyDefs(input),
  );
}

// --- Deterministic fallback ------------------------------------------------

/** Which competency a given impact category most directly evidences. */
const CATEGORY_TO_COMPETENCY: Record<string, string> = {
  delivery: "delivery",
  leadership: "leadership",
  collaboration: "collaboration",
  "technical-impact": "craft",
  "customer-impact": "impact",
  "revenue-impact": "impact",
  "cost-saving": "impact",
  "process-improvement": "delivery",
  "quality-improvement": "craft",
  mentorship: "mentorship",
  "crisis-handling": "leadership",
  "learning-growth": "craft",
  other: "scope",
};

function coverageFor(count: number): CompetencyCoverage {
  if (count >= 4) return "strong";
  if (count >= 2) return "some";
  if (count === 1) return "thin";
  return "none";
}

export function rulesReadiness(input: ReadinessInput): ReadinessResult {
  // Custom rubrics have arbitrary competency keys, so the category→competency
  // map doesn't apply — fall back to keyword overlap against each competency.
  if (input.competencies && input.competencies.length) {
    return keywordReadiness(input, input.competencies);
  }

  const byCompetency = new Map<string, string[]>();
  for (const key of COMPETENCY_VALUES) byCompetency.set(key, []);

  for (const win of input.wins) {
    const key = CATEGORY_TO_COMPETENCY[win.impactCategory] ?? "scope";
    byCompetency.get(key)!.push(win.id);
  }

  const competencies: ReadinessCompetency[] = COMPETENCY_VALUES.map((key) => {
    const ids = byCompetency.get(key) ?? [];
    const coverage = coverageFor(ids.length);
    return {
      key,
      coverage,
      evidenceWinIds: ids,
      gap:
        coverage === "none"
          ? `No captured wins clearly evidence ${competencyLabel(key).toLowerCase()} yet.`
          : coverage === "thin"
            ? `Only one win touches ${competencyLabel(key).toLowerCase()} — add more to make the case.`
            : "",
      suggestion:
        coverage === "strong"
          ? "Well covered — pick your strongest example for the packet."
          : `Capture a win that shows ${competencyLabel(key).toLowerCase()} at the ${careerLevelLabel(input.level)} level.`,
    };
  });

  const covered = competencies.filter((c) => c.coverage !== "none").length;
  const summary = `Based on category mapping, ${covered} of ${competencies.length} competencies have some evidence for ${careerLevelLabel(
    input.level,
  )} on the ${careerTrackLabel(input.track)} track. Set an API key for a deeper, wins-aware analysis.`;

  return { summary, competencies };
}

// Short, high-signal words to ignore when matching wins to rubric competencies.
const STOPWORDS = new Set([
  "and", "the", "for", "with", "your", "you", "that", "this", "from", "into",
  "across", "other", "work", "level", "using", "able", "ability", "beyond",
  "their", "them", "they", "have", "more", "than", "when", "what", "which",
  "team", "teams", "owns", "own",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length > 3 && !STOPWORDS.has(t)),
  );
}

function winTokens(win: WinForReadiness): Set<string> {
  return tokenize(
    [win.title, win.impactSummary, win.result, win.skills.join(" ")]
      .filter(Boolean)
      .join(" "),
  );
}

/**
 * Deterministic fallback for custom rubrics (no API key): attribute a win to a
 * competency when their text shares a meaningful keyword. Only ever references
 * real win ids — it never invents evidence.
 */
function keywordReadiness(
  input: ReadinessInput,
  defs: CompetencyDef[],
): ReadinessResult {
  const compTokens = defs.map((d) => ({
    def: d,
    tokens: tokenize(`${d.label} ${d.description}`),
  }));
  const wins = input.wins.map((w) => ({ id: w.id, tokens: winTokens(w) }));

  const competencies: ReadinessCompetency[] = compTokens.map(({ def, tokens }) => {
    const ids = wins
      .filter((w) => [...tokens].some((t) => w.tokens.has(t)))
      .map((w) => w.id);
    const coverage = coverageFor(ids.length);
    const label = def.label.toLowerCase();
    return {
      key: def.key,
      coverage,
      evidenceWinIds: ids,
      gap:
        coverage === "none"
          ? `No captured wins clearly evidence ${label} yet.`
          : coverage === "thin"
            ? `Only one win touches ${label} — add more to make the case.`
            : "",
      suggestion:
        coverage === "strong"
          ? "Well covered — pick your strongest example for the packet."
          : `Capture a win that shows ${label} at the ${careerLevelLabel(input.level)} level.`,
    };
  });

  const covered = competencies.filter((c) => c.coverage !== "none").length;
  const summary = `Based on keyword matching against your rubric, ${covered} of ${competencies.length} competencies have some evidence for ${careerLevelLabel(
    input.level,
  )} on the ${careerTrackLabel(input.track)} track. Set an API key for a deeper, wins-aware analysis.`;

  return { summary, competencies };
}

// --- Normalization ---------------------------------------------------------

const COVERAGE_VALUES: CompetencyCoverage[] = ["strong", "some", "thin", "none"];

function asCoverage(value: unknown): CompetencyCoverage {
  return COVERAGE_VALUES.includes(value as CompetencyCoverage)
    ? (value as CompetencyCoverage)
    : "none";
}

function normalize(
  raw: RawReadiness,
  wins: WinForReadiness[],
  defs: CompetencyDef[],
): ReadinessResult {
  const validIds = new Set(wins.map((w) => w.id));
  const validKeys = new Set(defs.map((d) => d.key));
  const seen = new Map<string, ReadinessCompetency>();

  for (const entry of raw.competencies ?? []) {
    const key = String(entry.key ?? "").trim();
    if (!validKeys.has(key)) continue;
    const evidence = Array.isArray(entry.evidenceWinIds)
      ? entry.evidenceWinIds.map(String).filter((id) => validIds.has(id))
      : [];
    seen.set(key, {
      key,
      coverage: asCoverage(entry.coverage),
      evidenceWinIds: evidence,
      gap: String(entry.gap ?? "").trim(),
      suggestion: String(entry.suggestion ?? "").trim(),
    });
  }

  // Ensure every competency is present, in the framework's order.
  const competencies = defs.map(
    (d) =>
      seen.get(d.key) ?? {
        key: d.key,
        coverage: "none" as CompetencyCoverage,
        evidenceWinIds: [],
        gap: "Not assessed from the provided wins.",
        suggestion: `Capture a win that evidences ${d.label.toLowerCase()}.`,
      },
  );

  return {
    summary: String(raw.summary ?? "").trim(),
    competencies,
  };
}
