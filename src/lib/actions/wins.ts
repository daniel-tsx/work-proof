"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { wins } from "@/db/schema";
import { emptyToNull, parseList } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { winSchema, type WinInput } from "@/lib/validators/win";

/** Maps the "none" / "" select sentinels to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
}

function toValues(data: WinInput) {
  const score = data.strengthScore ? Number(data.strengthScore) : null;
  return {
    title: data.title.trim(),
    winDate: data.winDate,
    projectId: selectToNull(data.projectId),
    reviewCycleId: selectToNull(data.reviewCycleId),
    roleContext: emptyToNull(data.roleContext),
    situation: emptyToNull(data.situation),
    action: emptyToNull(data.action),
    result: emptyToNull(data.result),
    impactSummary: emptyToNull(data.impactSummary),
    impactCategory: data.impactCategory,
    impactMetric: emptyToNull(data.impactMetric),
    skills: parseList(data.skills),
    peopleInvolved: parseList(data.peopleInvolved),
    evidenceLinks: parseList(data.evidenceLinks),
    notes: emptyToNull(data.notes),
    isPrivate: data.isPrivate,
    strengthScore: score && score >= 1 && score <= 5 ? score : null,
  };
}

export async function createWin(input: WinInput) {
  const user = await requireUser();
  const data = winSchema.parse(input);

  const [row] = await db
    .insert(wins)
    .values({ userId: user.id, ...toValues(data) })
    .returning({ id: wins.id });

  revalidatePath("/wins");
  revalidatePath("/dashboard");
  return { ok: true as const, id: row.id };
}

export async function updateWin(id: string, input: WinInput) {
  const user = await requireUser();
  const data = winSchema.parse(input);

  await db
    .update(wins)
    .set({ ...toValues(data), updatedAt: new Date() })
    .where(and(eq(wins.id, id), eq(wins.userId, user.id)));

  revalidatePath("/wins");
  revalidatePath(`/wins/${id}`);
  revalidatePath("/dashboard");
  return { ok: true as const, id };
}

export async function deleteWin(id: string) {
  const user = await requireUser();

  await db.delete(wins).where(and(eq(wins.id, id), eq(wins.userId, user.id)));

  revalidatePath("/wins");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
