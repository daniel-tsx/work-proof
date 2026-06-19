"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { generatedDocs } from "@/db/schema";
import { analyzeReadiness, type ReadinessResult } from "@/lib/ai";
import { aiQuotaError, checkAiQuota, recordAiUsage } from "@/lib/billing/usage";
import {
  careerLevelLabel,
  careerTrackLabel,
  competencyLabel,
} from "@/lib/constants";
import { emptyToNull } from "@/lib/format";
import { listWins } from "@/lib/queries/wins";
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

export type ReadinessWin = { id: string; title: string; winDate: string };

/** Runs the readiness analysis against the user's own wins (optionally date-scoped). */
export async function runReadiness(input: ReadinessFormInput) {
  const user = await requireUser();
  const data = readinessSchema.parse(input);

  const rows = await listWins(user.id, {
    from: data.from || undefined,
    to: data.to || undefined,
  });

  if (rows.length === 0) {
    return {
      ok: false as const,
      error: "No wins in this range. Capture a few wins first.",
    };
  }

  const quota = await checkAiQuota(user.id);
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

  const { readiness, source } = await analyzeReadiness({
    track: data.track,
    level: data.level,
    wins,
  });
  await recordAiUsage(user.id);

  const winList: ReadinessWin[] = rows.map((w) => ({
    id: w.id,
    title: w.title,
    winDate: w.winDate,
  }));

  const markdown = buildReadinessMarkdown(
    { track: data.track, level: data.level },
    readiness,
    winList,
  );

  return { ok: true as const, readiness, source, wins: winList, markdown };
}

/** Persists a readiness report as a saved document (shows under Brag docs). */
export async function saveReadinessReport(input: SaveReadinessInput) {
  const user = await requireUser();
  const data = saveReadinessSchema.parse(input);

  const [row] = await db
    .insert(generatedDocs)
    .values({
      userId: user.id,
      title: data.title,
      format: "promotion-readiness",
      content: data.content,
      selectedWinIds: data.selectedWinIds,
      dateRangeStart: emptyToNull(data.dateRangeStart),
      dateRangeEnd: emptyToNull(data.dateRangeEnd),
    })
    .returning({ id: generatedDocs.id });

  revalidatePath("/brag-docs");
  return { ok: true as const, id: row.id };
}

function buildReadinessMarkdown(
  meta: { track: string; level: string },
  readiness: ReadinessResult,
  wins: ReadinessWin[],
): string {
  const titleById = new Map(wins.map((w) => [w.id, w.title]));
  const lines: string[] = [];

  lines.push(
    `# Promotion readiness — ${careerLevelLabel(meta.level)} (${careerTrackLabel(
      meta.track,
    )})`,
    "",
  );
  if (readiness.summary) lines.push(readiness.summary, "");

  lines.push("## Competency coverage", "");
  for (const c of readiness.competencies) {
    lines.push(`### ${competencyLabel(c.key)} — ${COVERAGE_LABEL[c.coverage]}`, "");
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
