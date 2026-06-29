"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { learningEntries } from "@/db/schema";
import { emptyToNull } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { requireUser } from "@/lib/session";
import { learningSchema, type LearningInput } from "@/lib/validators/learning";

/** Maps the "none" select sentinel to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
}

function toValues(data: LearningInput) {
  return {
    title: data.title.trim(),
    entryDate: data.entryDate,
    skill: emptyToNull(data.skill),
    sourceType: data.sourceType,
    summary: emptyToNull(data.summary),
    lesson: emptyToNull(data.lesson),
    nextStep: emptyToNull(data.nextStep),
    linkedWinIds: data.linkedWinIds,
    goalId: selectToNull(data.goalId),
  };
}

export async function createLearningEntry(input: LearningInput) {
  const user = await requireUser();
  const data = learningSchema.parse(input);

  const [row] = await db
    .insert(learningEntries)
    .values({ userId: user.id, ...toValues(data) })
    .returning({ id: learningEntries.id });

  captureServer(ANALYTICS_EVENTS.learningLogged, user.id);

  revalidatePath("/learning");
  return { ok: true as const, id: row.id };
}

export async function updateLearningEntry(id: string, input: LearningInput) {
  const user = await requireUser();
  const data = learningSchema.parse(input);

  const [row] = await db
    .update(learningEntries)
    .set({ ...toValues(data), updatedAt: new Date() })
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

  const rows = await db
    .insert(learningEntries)
    .values(items.map((item) => ({ userId: user.id, ...toValues(item) })))
    .returning({ id: learningEntries.id });

  revalidatePath("/learning");
  return { ok: true as const, count: rows.length };
}
