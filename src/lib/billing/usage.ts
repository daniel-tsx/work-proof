import { lt, sql } from "drizzle-orm";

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
 * start of an AI action. A failed provider call or an unconfigured provider still
 * consumes the credit because the action returns a useful deterministic fallback;
 * this is an intentional attempt-based product rule, not a provider-cost counter.
 *
 * Only Free needs the usage read up front (for the cap); reserving up front
 * (rather than recording afterward) avoids a second entitlements/subscription
 * read per generation.
 */
export async function consumeAiCredit(userId: string): Promise<QuotaCheck> {
  const { aiMonthlyLimit } = await getEntitlements(userId);
  const period = currentPeriod();

  // Free reserves atomically. The conditional conflict update prevents two
  // concurrent requests from overshooting the allowance.
  if (aiMonthlyLimit !== null) {
    const [reserved] = await db
      .insert(usageCounters)
      .values({ userId, period, aiGenerations: 1 })
      .onConflictDoUpdate({
        target: [usageCounters.userId, usageCounters.period],
        set: {
          aiGenerations: sql`${usageCounters.aiGenerations} + 1`,
          updatedAt: new Date(),
        },
        setWhere: lt(usageCounters.aiGenerations, aiMonthlyLimit),
      })
      .returning({ aiGenerations: usageCounters.aiGenerations });

    if (!reserved) {
      return {
        ok: false,
        limit: aiMonthlyLimit,
        used: await getUsage(userId),
      };
    }
    return { ok: true };
  }

  // Pro is unlimited but still recorded for the existing usage meter.
  await db
    .insert(usageCounters)
    .values({ userId, period, aiGenerations: 1 })
    .onConflictDoUpdate({
      target: [usageCounters.userId, usageCounters.period],
      set: {
        aiGenerations: sql`${usageCounters.aiGenerations} + 1`,
        updatedAt: new Date(),
      },
    });

  return { ok: true };
}
