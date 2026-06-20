"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { wins } from "@/db/schema";
import { coachWin, draftWinFromText } from "@/lib/ai";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import { emptyToNull, joinList, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import {
  applySuggestionSchema,
  quickCaptureSchema,
  winSchema,
  type ApplySuggestionInput,
  type QuickCaptureInput,
  type WinInput,
} from "@/lib/validators/win";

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

  captureServer(ANALYTICS_EVENTS.winCreated, user.id);

  revalidatePath("/wins");
  revalidatePath("/dashboard");
  return { ok: true as const, id: row.id };
}

export async function updateWin(id: string, input: WinInput) {
  const user = await requireUser();
  const data = winSchema.parse(input);

  const [row] = await db
    .update(wins)
    .set({ ...toValues(data), updatedAt: new Date() })
    .where(and(eq(wins.id, id), eq(wins.userId, user.id)))
    .returning({ id: wins.id });

  if (!row) return { ok: false as const, error: "Win not found." };

  revalidatePath("/wins");
  revalidatePath(`/wins/${id}`);
  revalidatePath("/dashboard");
  return { ok: true as const, id };
}

/**
 * Quick Capture: draft a structured win from freeform text. Returns form-shaped
 * values to pre-fill the win form; nothing is persisted until the user saves.
 */
export async function draftWin(input: QuickCaptureInput) {
  const user = await requireUser();
  const { text } = quickCaptureSchema.parse(input);

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const { draft, source } = await draftWinFromText(text);

  captureServer(ANALYTICS_EVENTS.quickCaptureUsed, user.id, { source });

  const values: Partial<WinInput> = {
    title: draft.title,
    situation: draft.situation,
    action: draft.action,
    result: draft.result,
    impactSummary: draft.impactSummary,
    impactCategory: draft.impactCategory as WinInput["impactCategory"],
    impactMetric: draft.impactMetric,
    skills: joinList(draft.skills),
    peopleInvolved: joinList(draft.peopleInvolved),
  };

  return { ok: true as const, draft: values, source };
}

/** Runs the AI coach against one of the user's own wins. Reads only, persists nothing. */
export async function coachWinAction(id: string) {
  const user = await requireUser();

  const win = await db.query.wins.findFirst({
    where: and(eq(wins.id, id), eq(wins.userId, user.id)),
  });
  if (!win) return { ok: false as const, error: "Win not found." };

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const { coaching, source } = await coachWin({
    title: win.title,
    situation: win.situation,
    action: win.action,
    result: win.result,
    impactSummary: win.impactSummary,
    impactCategory: win.impactCategory,
    impactMetric: win.impactMetric,
    skills: win.skills,
    peopleInvolved: win.peopleInvolved,
  });

  captureServer(ANALYTICS_EVENTS.winCoached, user.id, { source });

  return { ok: true as const, coaching, source };
}

/** Writes an accepted AI suggestion (summary and/or STAR fields) back to a win. */
export async function applyWinSuggestion(id: string, patch: ApplySuggestionInput) {
  const user = await requireUser();
  const data = applySuggestionSchema.parse(patch);

  const updates: Partial<typeof wins.$inferInsert> = {};
  if (data.impactSummary !== undefined)
    updates.impactSummary = emptyToNull(data.impactSummary);
  if (data.situation !== undefined) updates.situation = emptyToNull(data.situation);
  if (data.action !== undefined) updates.action = emptyToNull(data.action);
  if (data.result !== undefined) updates.result = emptyToNull(data.result);

  if (Object.keys(updates).length === 0) {
    return { ok: false as const, error: "Nothing to apply." };
  }

  await db
    .update(wins)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(wins.id, id), eq(wins.userId, user.id)));

  revalidatePath("/wins");
  revalidatePath(`/wins/${id}`);
  return { ok: true as const };
}

export async function deleteWin(id: string) {
  const user = await requireUser();

  await db.delete(wins).where(and(eq(wins.id, id), eq(wins.userId, user.id)));

  revalidatePath("/wins");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
