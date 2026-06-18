"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { profiles, user } from "@/db/schema";
import { emptyToNull } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { settingsSchema, type SettingsInput } from "@/lib/validators/settings";

export async function updateSettings(input: SettingsInput) {
  const current = await requireUser();
  const data = settingsSchema.parse(input);

  const defaultReviewCycleId =
    data.defaultReviewCycleId && data.defaultReviewCycleId !== "none"
      ? data.defaultReviewCycleId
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
