"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { reviewCycles } from "@/db/schema";
import { emptyToNull } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { requireUser } from "@/lib/session";
import {
  reviewCycleSchema,
  type ReviewCycleInput,
} from "@/lib/validators/review-cycle";

function toValues(data: ReviewCycleInput) {
  return {
    name: data.name.trim(),
    startDate: emptyToNull(data.startDate),
    endDate: emptyToNull(data.endDate),
    reviewDate: emptyToNull(data.reviewDate),
    goal: emptyToNull(data.goal),
    notes: emptyToNull(data.notes),
  };
}

export async function createReviewCycle(input: ReviewCycleInput) {
  const user = await requireUser();
  const data = reviewCycleSchema.parse(input);

  const [row] = await db
    .insert(reviewCycles)
    .values({ userId: user.id, ...toValues(data) })
    .returning({ id: reviewCycles.id });

  captureServer(ANALYTICS_EVENTS.reviewCycleCreated, user.id);

  revalidatePath("/review-cycles");
  revalidatePath("/dashboard");
  return { ok: true as const, id: row.id };
}

export async function updateReviewCycle(id: string, input: ReviewCycleInput) {
  const user = await requireUser();
  const data = reviewCycleSchema.parse(input);

  const [row] = await db
    .update(reviewCycles)
    .set({ ...toValues(data), updatedAt: new Date() })
    .where(and(eq(reviewCycles.id, id), eq(reviewCycles.userId, user.id)))
    .returning({ id: reviewCycles.id });

  if (!row) return { ok: false as const, error: "Review cycle not found." };

  revalidatePath("/review-cycles");
  revalidatePath(`/review-cycles/${id}`);
  revalidatePath("/dashboard");
  return { ok: true as const, id };
}

export async function deleteReviewCycle(id: string) {
  const user = await requireUser();

  await db
    .delete(reviewCycles)
    .where(and(eq(reviewCycles.id, id), eq(reviewCycles.userId, user.id)));

  revalidatePath("/review-cycles");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
