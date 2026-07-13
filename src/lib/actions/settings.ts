"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { profiles, reviewCycles, user } from "@/db/schema";
import { emptyToNull } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { settingsSchema, type SettingsInput } from "@/lib/validators/settings";

export async function updateSettings(input: SettingsInput) {
  const current = await requireUser();
  const data = settingsSchema.parse(input);

  const requestedCycleId =
    data.defaultReviewCycleId && data.defaultReviewCycleId !== "none"
      ? data.defaultReviewCycleId
      : null;
  const defaultReviewCycleId = requestedCycleId
    ? (
        await db.query.reviewCycles.findFirst({
          where: and(
            eq(reviewCycles.id, requestedCycleId),
            eq(reviewCycles.userId, current.id),
          ),
          columns: { id: true },
        })
      )?.id ?? null
    : null;

  await db
    .update(user)
    .set({ name: data.name.trim(), updatedAt: new Date() })
    .where(eq(user.id, current.id));

  await db
    .insert(profiles)
    .values({
      userId: current.id,
      role: emptyToNull(data.role),
      company: emptyToNull(data.company),
      preferredTone: data.preferredTone,
      captureReminderCadence: data.captureReminderCadence,
      defaultReviewCycleId,
    })
    .onConflictDoUpdate({
      target: profiles.userId,
      set: {
        role: emptyToNull(data.role),
        company: emptyToNull(data.company),
        preferredTone: data.preferredTone,
        captureReminderCadence: data.captureReminderCadence,
        defaultReviewCycleId,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/settings");
  revalidatePath("/", "layout");
  return { ok: true as const };
}
