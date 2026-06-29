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
 * Reserves one AI generation for the current month and records it. Free also
 * enforces the monthly cap (refusing once the limit is hit); Pro is unlimited
 * but the generation is still recorded, so per-user AI usage stays observable
 * (the `/billing` meter and admin overview read this counter). Call once at the
 * start of an AI action: the credit is consumed on attempt, which is equivalent
 * to "on success" here because every AI flow has a deterministic fallback and so
 * always returns a result (nothing to refund).
 *
 * Only Free needs the usage read up front (for the cap); reserving up front
 * (rather than recording afterward) avoids a second entitlements/subscription
 * read per generation.
 */
export async function consumeAiCredit(userId: string): Promise<QuotaCheck> {
  const { aiMonthlyLimit } = await getEntitlements(userId);

  // Free enforces the monthly cap; Pro (null) is unlimited but still recorded.
  if (aiMonthlyLimit !== null) {
    const used = await getUsage(userId);
    if (used >= aiMonthlyLimit) return { ok: false, limit: aiMonthlyLimit, used };
  }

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

  return { ok: true };
}
