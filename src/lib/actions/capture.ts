"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { wins } from "@/db/schema";
import { createGoalsBulk } from "@/lib/actions/goals";
import { createLearningEntriesBulk } from "@/lib/actions/learning";
import { aiEventProperties, draftCaptureItems } from "@/lib/ai";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import { emptyToNull, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import {
  captureSchema,
  saveCaptureSchema,
  type CaptureInput,
  type SaveCaptureInput,
} from "@/lib/validators/capture";
import type { WinInput } from "@/lib/validators/win";

/**
 * Universal Capture: sort messy notes into typed drafts (wins, goals, learning)
 * for review. Costs one AI credit per run (not per draft). Nothing is persisted
 * here — the user saves the reviewed batch via `saveCapture`.
 */
export async function draftCapture(input: CaptureInput) {
  const user = await requireUser();
  const { text } = captureSchema.parse(input);

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const { drafts, source, metadata } = await draftCaptureItems(text);

  captureServer(ANALYTICS_EVENTS.captureDrafted, user.id, {
    source,
    count: drafts.length,
    ...aiEventProperties(metadata),
  });

  return { ok: true as const, drafts, source };
}

/**
 * Capture wins are always lightweight (no project/cycle/strength in the review
 * UI), so we map only the fields the user can set and let column defaults fill
 * the rest. Inserted directly here rather than via `createWinsBulk` so the
 * backfill-specific analytics event isn't fired for a capture save.
 */
function captureWinValues(w: WinInput) {
  return {
    title: w.title.trim(),
    winDate: w.winDate,
    situation: emptyToNull(w.situation),
    action: emptyToNull(w.action),
    result: emptyToNull(w.result),
    impactSummary: emptyToNull(w.impactSummary),
    impactCategory: w.impactCategory,
    impactMetric: emptyToNull(w.impactMetric),
    skills: parseList(w.skills),
    peopleInvolved: parseList(w.peopleInvolved),
  };
}

/** Persists a reviewed batch of capture drafts (no AI credit). Owner-scoped. */
export async function saveCapture(input: SaveCaptureInput) {
  const user = await requireUser();
  const data = saveCaptureSchema.parse(input);

  let count = 0;

  if (data.wins.length > 0) {
    const rows = await db
      .insert(wins)
      .values(data.wins.map((w) => ({ userId: user.id, ...captureWinValues(w) })))
      .returning({ id: wins.id });
    count += rows.length;
    revalidatePath("/wins");
    revalidatePath("/dashboard");
  }

  if (data.goals.length > 0) {
    const res = await createGoalsBulk(data.goals);
    if (res.ok) count += res.count;
  }

  if (data.learnings.length > 0) {
    const res = await createLearningEntriesBulk(data.learnings);
    if (res.ok) count += res.count;
  }

  captureServer(ANALYTICS_EVENTS.captureSaved, user.id, { count });

  return { ok: true as const, count };
}
