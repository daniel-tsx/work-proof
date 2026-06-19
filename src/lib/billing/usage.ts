import { sql } from "drizzle-orm";

import { db } from "@/db";
import { usageCounters } from "@/db/schema";

import { currentPeriod, getEntitlements, getUsage } from "./queries";

export type QuotaCheck = { ok: true } | { ok: false; limit: number; used: number };

/** User-facing message when the Free plan's monthly AI limit is reached. */
export function aiQuotaError(check: Extract<QuotaCheck, { ok: false }>): string {
  return `You've used all ${check.limit} AI generations on the Free plan this month. Upgrade to Pro for unlimited — see Billing.`;
}

/**
 * Whether the user has AI-generation quota left this month. Pro (and any
 * unlimited plan) always passes. Call before running an AI feature.
 */
export async function checkAiQuota(userId: string): Promise<QuotaCheck> {
  const { aiMonthlyLimit } = await getEntitlements(userId);
  if (aiMonthlyLimit === null) return { ok: true };
  const used = await getUsage(userId);
  if (used >= aiMonthlyLimit) return { ok: false, limit: aiMonthlyLimit, used };
  return { ok: true };
}

/**
 * Records one AI generation against the current month. No-op for unlimited
 * plans (nothing to enforce). Call after a successful generation so failed
 * attempts don't burn quota.
 */
export async function recordAiUsage(userId: string): Promise<void> {
  const { aiMonthlyLimit } = await getEntitlements(userId);
  if (aiMonthlyLimit === null) return;
  await db
    .insert(usageCounters)
    .values({ userId, period: currentPeriod(), aiGenerations: 1 })
    .onConflictDoUpdate({
      target: [usageCounters.userId, usageCounters.period],
      set: {
        aiGenerations: sql`${usageCounters.aiGenerations} + 1`,
        updatedAt: new Date(),
      },
    });
}
