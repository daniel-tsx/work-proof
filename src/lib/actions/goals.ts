"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { goals } from "@/db/schema";
import { emptyToNull, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { requireUser } from "@/lib/session";
import { goalSchema, type GoalInput } from "@/lib/validators/goal";

/** Maps the "none" select sentinel to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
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
    .values({ userId: user.id, ...toValues(data) })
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
    .set({ ...toValues(data), updatedAt: new Date() })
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
  const items = goalSchema.array().min(1).parse(input);

  const rows = await db
    .insert(goals)
    .values(items.map((item) => ({ userId: user.id, ...toValues(item) })))
    .returning({ id: goals.id });

  revalidatePath("/goals");
  return { ok: true as const, count: rows.length };
}
