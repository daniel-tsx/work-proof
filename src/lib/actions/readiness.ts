"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { generatedDocs } from "@/db/schema";
import {
  aiEventProperties,
  analyzeReadiness,
  type CompetencyDef,
  type ReadinessResult,
} from "@/lib/ai";
import { getEntitlements } from "@/lib/billing/queries";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import {
  COMPETENCIES,
  DEFAULT_RUBRIC_NAME,
  careerLevelLabel,
  careerTrackLabel,
  competencyLabel,
} from "@/lib/constants";
import { emptyToNull } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { getRubric } from "@/lib/queries/rubrics";
import { listWins, listWinsByIds } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";
import {
  readinessSchema,
  saveReadinessSchema,
  type ReadinessFormInput,
  type SaveReadinessInput,
} from "@/lib/validators/readiness";

const COVERAGE_LABEL: Record<string, string> = {
  strong: "Strong",
  some: "Some",
  thin: "Thin",
  none: "No evidence",
};

const MAX_READINESS_WINS = 100;

/** Cookd's generic competencies as `CompetencyDef`s (the default framework). */
const DEFAULT_DEFS: CompetencyDef[] = COMPETENCIES.map((c) => ({
  key: c.value,
  label: c.label,
  description: c.description,
}));

export type ReadinessWin = { id: string; title: string; winDate: string };

/** Runs the readiness analysis against the user's own wins (optionally date-scoped). */
export async function runReadiness(input: ReadinessFormInput) {
  const user = await requireUser();
  const data = readinessSchema.parse(input);

  // Resolve the framework: a saved custom rubric (Pro), or the default.
  let competencies: CompetencyDef[] | undefined;
  let rubricText: string | undefined;
  let rubricName = DEFAULT_RUBRIC_NAME;
  let track: string = data.track;
  let level: string = data.level;

  if (data.rubricId) {
    const { canUseCustomRubrics } = await getEntitlements(user.id);
    if (!canUseCustomRubrics) {
      return {
        ok: false as const,
        error:
          "Custom rubrics are a Pro feature. Upgrade to analyze against your own rubric — see Billing.",
        upgrade: true as const,
      };
    }
    const rubric = await getRubric(data.rubricId, user.id);
    if (!rubric) return { ok: false as const, error: "Rubric not found." };
    competencies = rubric.competencies;
    rubricText = rubric.sourceText ?? undefined;
    rubricName = rubric.name;
    track = rubric.track;
    level = rubric.targetLevel;
  }

  // A review cycle scopes to its linked wins (owner-scoped by listWins);
  // otherwise fall back to the date range. The two don't combine.
  const rows = data.reviewCycleId
    ? await listWins(user.id, { reviewCycleId: data.reviewCycleId })
    : await listWins(user.id, {
        from: data.from || undefined,
        to: data.to || undefined,
      });

  if (rows.length === 0) {
    return {
      ok: false as const,
      error: data.reviewCycleId
        ? "This review cycle has no wins yet. Link a few wins to it first."
        : "No wins in this range. Capture a few wins first.",
    };
  }
  if (rows.length > MAX_READINESS_WINS) {
    return {
      ok: false as const,
      error: `This range has more than ${MAX_READINESS_WINS} wins. Narrow the date range or choose a review cycle so the analysis stays focused.`,
    };
  }

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const wins = rows.map((w) => ({
    id: w.id,
    title: w.title,
    winDate: w.winDate,
    impactCategory: w.impactCategory,
    impactSummary: w.impactSummary,
    result: w.result,
    impactMetric: w.impactMetric,
    skills: w.skills,
  }));

  const { readiness, source, metadata } = await analyzeReadiness({
    track,
    level,
    wins,
    competencies,
    rubricText,
  });

  captureServer(ANALYTICS_EVENTS.prepReadinessRun, user.id, {
    source,
    track,
    level,
    ...aiEventProperties(metadata),
  });

  const winList: ReadinessWin[] = rows.map((w) => ({
    id: w.id,
    title: w.title,
    winDate: w.winDate,
  }));

  const defs = competencies ?? DEFAULT_DEFS;

  const markdown = buildReadinessMarkdown(
    { track, level, rubricName },
    defs,
    readiness,
    winList,
  );

  return {
    ok: true as const,
    readiness,
    source,
    wins: winList,
    markdown,
    competencies: defs,
    rubricName,
    track,
    level,
  };
}

/** Persists a readiness report as a saved document (shows under Brag docs). */
export async function saveReadinessReport(input: SaveReadinessInput) {
  const user = await requireUser();
  const data = saveReadinessSchema.parse(input);
  const ownedWins = await listWinsByIds(user.id, data.selectedWinIds);
  if (ownedWins.length !== data.selectedWinIds.length) {
    return {
      ok: false as const,
      error: "One or more selected wins were not found.",
    };
  }

  const [row] = await db
    .insert(generatedDocs)
    .values({
      userId: user.id,
      title: data.title,
      format: "promotion-readiness",
      content: data.content,
      selectedWinIds: ownedWins.map((win) => win.id),
      dateRangeStart: emptyToNull(data.dateRangeStart),
      dateRangeEnd: emptyToNull(data.dateRangeEnd),
    })
    .returning({ id: generatedDocs.id });

  revalidatePath("/brag-docs");
  return { ok: true as const, id: row.id };
}

function buildReadinessMarkdown(
  meta: { track: string; level: string; rubricName: string },
  defs: CompetencyDef[],
  readiness: ReadinessResult,
  wins: ReadinessWin[],
): string {
  const titleById = new Map(wins.map((w) => [w.id, w.title]));
  const labelByKey = new Map(defs.map((d) => [d.key, d.label]));
  const lines: string[] = [];

  lines.push(
    `# Promotion readiness — ${careerLevelLabel(meta.level)} (${careerTrackLabel(
      meta.track,
    )})`,
    "",
    `_Rubric: ${meta.rubricName}_`,
    "",
  );
  if (readiness.summary) lines.push(readiness.summary, "");

  lines.push("## Competency coverage", "");
  for (const c of readiness.competencies) {
    const label = labelByKey.get(c.key) ?? competencyLabel(c.key);
    lines.push(`### ${label} — ${COVERAGE_LABEL[c.coverage]}`, "");
    if (c.gap) lines.push(`- **Gap:** ${c.gap}`);
    if (c.suggestion) lines.push(`- **Next step:** ${c.suggestion}`);
    if (c.evidenceWinIds.length) {
      const titles = c.evidenceWinIds
        .map((id) => titleById.get(id))
        .filter(Boolean);
      if (titles.length) lines.push(`- **Evidence:** ${titles.join("; ")}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim() + "\n";
}
