"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { projects, reviewCycles, wins } from "@/db/schema";
import {
  aiEventProperties,
  coachWin,
  draftWinFromText,
  draftWinsFromText,
} from "@/lib/ai";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import { emptyToNull, joinList, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import {
  applySuggestionSchema,
  backfillSchema,
  bulkCreateWinsSchema,
  quickCaptureSchema,
  winSchema,
  type ApplySuggestionInput,
  type BackfillInput,
  type BulkCreateWinsInput,
  type QuickCaptureInput,
  type WinInput,
} from "@/lib/validators/win";

/** Maps the "none" / "" select sentinels to null. */
function selectToNull(value: string): string | null {
  return value && value !== "none" ? value : null;
}

/**
 * Resolves the form's projectId to a project the user actually owns, or null.
 * The win form only offers owned projects, so this only bites a crafted payload —
 * without it a foreign id would persist and the win-detail relation join would
 * surface another account's project name (and inject the win into that account's
 * project view). Mirrors `resolveOwnedGoalId` for the learning→goal link.
 */
async function resolveOwnedProjectId(
  userId: string,
  value: string,
): Promise<string | null> {
  const id = selectToNull(value);
  if (!id) return null;
  const owned = await db.query.projects.findFirst({
    where: and(eq(projects.id, id), eq(projects.userId, userId)),
    columns: { id: true },
  });
  return owned ? id : null;
}

/** Resolves the form's reviewCycleId to a cycle the user owns, or null (see above). */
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
    .values({
      userId: user.id,
      ...toValues(data),
      projectId: await resolveOwnedProjectId(user.id, data.projectId),
      reviewCycleId: await resolveOwnedReviewCycleId(user.id, data.reviewCycleId),
    })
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
    .set({
      ...toValues(data),
      projectId: await resolveOwnedProjectId(user.id, data.projectId),
      reviewCycleId: await resolveOwnedReviewCycleId(user.id, data.reviewCycleId),
      updatedAt: new Date(),
    })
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

  const { draft, source, metadata } = await draftWinFromText(text);

  captureServer(ANALYTICS_EVENTS.quickCaptureUsed, user.id, {
    source,
    ...aiEventProperties(metadata),
  });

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

/**
 * Backfill: split one freeform period recap into several form-shaped win drafts
 * for review. Costs one AI credit per run (not per win); nothing is persisted
 * until the user saves the reviewed batch via `createWinsBulk`.
 */
export async function draftBackfill(input: BackfillInput) {
  const user = await requireUser();
  const { text } = backfillSchema.parse(input);

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const { drafts, source, metadata } = await draftWinsFromText(text);

  captureServer(ANALYTICS_EVENTS.backfillDrafted, user.id, {
    source,
    count: drafts.length,
    ...aiEventProperties(metadata),
  });

  const values: Partial<WinInput>[] = drafts.map((draft) => ({
    title: draft.title,
    situation: draft.situation,
    action: draft.action,
    result: draft.result,
    impactSummary: draft.impactSummary,
    impactCategory: draft.impactCategory as WinInput["impactCategory"],
    impactMetric: draft.impactMetric,
    skills: joinList(draft.skills),
    peopleInvolved: joinList(draft.peopleInvolved),
  }));

  return { ok: true as const, drafts: values, source };
}

/** Persists a reviewed batch of backfill drafts in one insert. No AI credit. */
export async function createWinsBulk(input: BulkCreateWinsInput) {
  const user = await requireUser();
  const { wins: items } = bulkCreateWinsSchema.parse(input);

  const values = await Promise.all(
    items.map(async (item) => ({
      userId: user.id,
      ...toValues(item),
      projectId: await resolveOwnedProjectId(user.id, item.projectId),
      reviewCycleId: await resolveOwnedReviewCycleId(user.id, item.reviewCycleId),
    })),
  );

  const rows = await db
    .insert(wins)
    .values(values)
    .returning({ id: wins.id });

  captureServer(ANALYTICS_EVENTS.backfillSaved, user.id, { count: rows.length });

  revalidatePath("/wins");
  revalidatePath("/dashboard");
  return { ok: true as const, count: rows.length };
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

  const { coaching, source, metadata } = await coachWin({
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

  captureServer(ANALYTICS_EVENTS.winCoached, user.id, {
    source,
    ...aiEventProperties(metadata),
  });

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
