"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { goals, reviewCycles } from "@/db/schema";
import {
  aiEventProperties,
  analyzeGoalEvidence,
  analyzeReadiness,
  generateGoalSummary,
  type CompetencyDef,
} from "@/lib/ai";
import { getEntitlements } from "@/lib/billing/queries";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import { COMPETENCIES, DEFAULT_RUBRIC_NAME } from "@/lib/constants";
import { emptyToNull, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { getGoal } from "@/lib/queries/goals";
import { getRubric } from "@/lib/queries/rubrics";
import { listWinDetailsByIds } from "@/lib/queries/wins";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import { goalSchema, type GoalInput } from "@/lib/validators/goal";

const GOAL_ANALYSIS_UPGRADE =
  "AI goal analysis is a Pro feature. Upgrade to analyze a goal's evidence and generate summaries — see Billing.";

const EVIDENCE_LINKS_UPGRADE =
  "Mapping a goal to promotion competencies is a Pro feature. Upgrade to link your goals into promotion prep — see Billing.";

const CUSTOM_RUBRIC_UPGRADE =
  "Custom rubrics are a Pro feature. Upgrade to map against your own rubric — see Billing.";

/** Cookd's generic competencies as `CompetencyDef`s (the default framework). */
const DEFAULT_DEFS: CompetencyDef[] = COMPETENCIES.map((c) => ({
  key: c.value,
  label: c.label,
  description: c.description,
}));

/** Maps the "none" select sentinel to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
}

async function resolveOwnedReviewCycleId(
  userId: string,
  value: string,
): Promise<string | null> {
  const id = selectToNull(value);
  if (!id) return null;
  const owned = await db.query.reviewCycles.findFirst({
    where: and(eq(reviewCycles.id, id), eq(reviewCycles.userId, userId)),
    columns: { id: true },
  });
  return owned ? id : null;
}

/** Flattens a goal row to the shape the AI work-memory flows consume. */
function goalForAI(goal: {
  title: string;
  description: string | null;
  successMetric: string | null;
  targetDate: string | null;
  status: string;
  skills: string[];
}) {
  return {
    title: goal.title,
    description: goal.description,
    successMetric: goal.successMetric,
    targetDate: goal.targetDate,
    status: goal.status,
    skills: goal.skills,
  };
}

function toValues(data: GoalInput) {
  return {
    title: data.title.trim(),
    description: emptyToNull(data.description),
    status: data.status,
    confidence: data.confidence,
    targetDate: emptyToNull(data.targetDate),
    successMetric: emptyToNull(data.successMetric),
    reviewCycleId: selectToNull(data.reviewCycleId),
    linkedWinIds: data.linkedWinIds,
    skills: parseList(data.skills),
    notes: emptyToNull(data.notes),
  };
}

export async function createGoal(input: GoalInput) {
  const user = await requireUser();
  const data = goalSchema.parse(input);

  const [row] = await db
    .insert(goals)
    .values({
      userId: user.id,
      ...toValues(data),
      reviewCycleId: await resolveOwnedReviewCycleId(
        user.id,
        data.reviewCycleId,
      ),
    })
    .returning({ id: goals.id });

  captureServer(ANALYTICS_EVENTS.goalCreated, user.id);

  revalidatePath("/goals");
  return { ok: true as const, id: row.id };
}

export async function updateGoal(id: string, input: GoalInput) {
  const user = await requireUser();
  const data = goalSchema.parse(input);

  const [row] = await db
    .update(goals)
    .set({
      ...toValues(data),
      reviewCycleId: await resolveOwnedReviewCycleId(
        user.id,
        data.reviewCycleId,
      ),
      updatedAt: new Date(),
    })
    .where(and(eq(goals.id, id), eq(goals.userId, user.id)))
    .returning({ id: goals.id });

  if (!row) return { ok: false as const, error: "Goal not found." };

  revalidatePath("/goals");
  revalidatePath(`/goals/${id}`);
  return { ok: true as const, id };
}

export async function deleteGoal(id: string) {
  const user = await requireUser();

  await db.delete(goals).where(and(eq(goals.id, id), eq(goals.userId, user.id)));

  revalidatePath("/goals");
  return { ok: true as const };
}

/**
 * Persists a reviewed batch of goal drafts in one insert (no AI credit) — used
 * by Universal Capture's save step. Each item is the same form-shaped goal as a
 * single create, so it goes through the same validation and value mapping.
 */
export async function createGoalsBulk(input: GoalInput[]) {
  const user = await requireUser();
  const items = goalSchema.array().min(1).max(50).parse(input);

  const values = await Promise.all(
    items.map(async (item) => ({
      userId: user.id,
      ...toValues(item),
      reviewCycleId: await resolveOwnedReviewCycleId(
        user.id,
        item.reviewCycleId,
      ),
    })),
  );

  const rows = await db
    .insert(goals)
    .values(values)
    .returning({ id: goals.id });

  revalidatePath("/goals");
  return { ok: true as const, count: rows.length };
}

/**
 * Pro: analyze how well a goal's linked wins evidence it. Reads only the user's
 * own goal + wins, consumes one AI credit, and persists nothing. Gated by
 * `canUseAdvancedGoalAnalysis` server-side (the UI also gates the button).
 */
export async function analyzeGoalEvidenceAction(goalId: string) {
  const user = await requireUser();

  const { canUseAdvancedGoalAnalysis } = await getEntitlements(user.id);
  if (!canUseAdvancedGoalAnalysis) {
    return { ok: false as const, error: GOAL_ANALYSIS_UPGRADE, upgrade: true as const };
  }

  const goal = await getGoal(goalId, user.id);
  if (!goal) return { ok: false as const, error: "Goal not found." };

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const linkedWins = await listWinDetailsByIds(user.id, goal.linkedWinIds);
  const { evidence, source, metadata } = await analyzeGoalEvidence({
    goal: goalForAI(goal),
    linkedWins,
  });

  captureServer(ANALYTICS_EVENTS.goalEvidenceAnalyzed, user.id, {
    source,
    ...aiEventProperties(metadata),
  });

  return { ok: true as const, evidence, source };
}

/**
 * Pro: generate a review-ready Markdown progress summary for a goal, grounded in
 * its linked wins + learning. Consumes one AI credit; persists nothing. Gated by
 * `canUseAdvancedGoalAnalysis` server-side.
 */
export async function generateGoalSummaryAction(goalId: string) {
  const user = await requireUser();

  const { canUseAdvancedGoalAnalysis } = await getEntitlements(user.id);
  if (!canUseAdvancedGoalAnalysis) {
    return { ok: false as const, error: GOAL_ANALYSIS_UPGRADE, upgrade: true as const };
  }

  const goal = await getGoal(goalId, user.id);
  if (!goal) return { ok: false as const, error: "Goal not found." };

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const linkedWins = await listWinDetailsByIds(user.id, goal.linkedWinIds);
  const linkedLearning = goal.learningEntries.map((l) => ({
    title: l.title,
    lesson: l.lesson,
    skill: l.skill,
  }));

  const { content, source, metadata } = await generateGoalSummary({
    goal: goalForAI(goal),
    linkedWins,
    linkedLearning,
  });

  captureServer(ANALYTICS_EVENTS.goalSummaryGenerated, user.id, {
    source,
    ...aiEventProperties(metadata),
  });

  return { ok: true as const, content, source };
}

/**
 * Pro advanced evidence link: map a goal's linked wins onto promotion-prep
 * competencies (the default Cookd framework, or a saved custom rubric), reusing
 * the readiness flow. Consumes one AI credit; persists nothing. Gated by
 * `canUseAdvancedEvidenceLinks` (and `canUseCustomRubrics` for a saved rubric).
 */
export async function mapGoalToCompetencies(goalId: string, rubricId?: string) {
  const user = await requireUser();

  const ent = await getEntitlements(user.id);
  if (!ent.canUseAdvancedEvidenceLinks) {
    return { ok: false as const, error: EVIDENCE_LINKS_UPGRADE, upgrade: true as const };
  }

  // Resolve the framework: a saved custom rubric (Pro), or the default.
  let competencies: CompetencyDef[] | undefined;
  let rubricText: string | undefined;
  let rubricName = DEFAULT_RUBRIC_NAME;
  let track = "ic";
  let level = "senior";

  if (rubricId) {
    if (!ent.canUseCustomRubrics) {
      return { ok: false as const, error: CUSTOM_RUBRIC_UPGRADE, upgrade: true as const };
    }
    const rubric = await getRubric(rubricId, user.id);
    if (!rubric) return { ok: false as const, error: "Rubric not found." };
    competencies = rubric.competencies;
    rubricText = rubric.sourceText ?? undefined;
    rubricName = rubric.name;
    track = rubric.track;
    level = rubric.targetLevel;
  }

  const goal = await getGoal(goalId, user.id);
  if (!goal) return { ok: false as const, error: "Goal not found." };

  const linkedWins = await listWinDetailsByIds(user.id, goal.linkedWinIds);
  if (linkedWins.length === 0) {
    return {
      ok: false as const,
      error: "Link some wins to this goal first — there's nothing to map yet.",
    };
  }

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const { readiness, source, metadata } = await analyzeReadiness({
    track,
    level,
    wins: linkedWins,
    competencies,
    rubricText,
  });

  captureServer(ANALYTICS_EVENTS.goalEvidenceMapped, user.id, {
    source,
    ...aiEventProperties(metadata),
  });

  return {
    ok: true as const,
    readiness,
    source,
    competencies: competencies ?? DEFAULT_DEFS,
    rubricName,
  };
}
