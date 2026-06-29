"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { goals, learningEntries } from "@/db/schema";
import { emptyToNull } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { requireUser } from "@/lib/session";
import { learningSchema, type LearningInput } from "@/lib/validators/learning";

/** Maps the "none" select sentinel to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
}

/**
 * Resolves the form's goalId to a goal the user actually owns, or null. This
 * keeps the `goalId` link owner-scoped so a crafted payload can't attach a
 * learning entry to another account's goal (which would otherwise surface that
 * goal's title via the detail-page relation join) — same guarantee
 * `listWinsByIds` gives the `linkedWinIds` link.
 */
async function resolveOwnedGoalId(
  userId: string,
  value: string,
): Promise<string | null> {
  const id = selectToNull(value);
  if (!id) return null;
  const owned = await db.query.goals.findFirst({
    where: and(eq(goals.id, id), eq(goals.userId, userId)),
    columns: { id: true },
  });
  return owned ? id : null;
}

function toValues(data: LearningInput, goalId: string | null) {
  return {
    title: data.title.trim(),
    entryDate: data.entryDate,
    skill: emptyToNull(data.skill),
    sourceType: data.sourceType,
    summary: emptyToNull(data.summary),
    lesson: emptyToNull(data.lesson),
    nextStep: emptyToNull(data.nextStep),
    linkedWinIds: data.linkedWinIds,
    goalId,
  };
}

export async function createLearningEntry(input: LearningInput) {
  const user = await requireUser();
  const data = learningSchema.parse(input);
  const goalId = await resolveOwnedGoalId(user.id, data.goalId);

  const [row] = await db
    .insert(learningEntries)
    .values({ userId: user.id, ...toValues(data, goalId) })
    .returning({ id: learningEntries.id });

  captureServer(ANALYTICS_EVENTS.learningLogged, user.id);

  revalidatePath("/learning");
  return { ok: true as const, id: row.id };
}

export async function updateLearningEntry(id: string, input: LearningInput) {
  const user = await requireUser();
  const data = learningSchema.parse(input);
  const goalId = await resolveOwnedGoalId(user.id, data.goalId);

  const [row] = await db
    .update(learningEntries)
    .set({ ...toValues(data, goalId), updatedAt: new Date() })
    .where(and(eq(learningEntries.id, id), eq(learningEntries.userId, user.id)))
    .returning({ id: learningEntries.id });

  if (!row) return { ok: false as const, error: "Learning entry not found." };

  revalidatePath("/learning");
  revalidatePath(`/learning/${id}`);
  return { ok: true as const, id };
}

export async function deleteLearningEntry(id: string) {
  const user = await requireUser();

  await db
    .delete(learningEntries)
    .where(and(eq(learningEntries.id, id), eq(learningEntries.userId, user.id)));

  revalidatePath("/learning");
  return { ok: true as const };
}

/**
 * Persists a reviewed batch of learning drafts in one insert (no AI credit) —
 * used by Universal Capture's save step. Each item is the same form-shaped
 * entry as a single create.
 */
export async function createLearningEntriesBulk(input: LearningInput[]) {
  const user = await requireUser();
  const items = learningSchema.array().min(1).parse(input);

  const values = await Promise.all(
    items.map(async (item) => ({
      userId: user.id,
      ...toValues(item, await resolveOwnedGoalId(user.id, item.goalId)),
    })),
  );

  const rows = await db
    .insert(learningEntries)
    .values(values)
    .returning({ id: learningEntries.id });

  revalidatePath("/learning");
  return { ok: true as const, count: rows.length };
}
