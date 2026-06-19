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
 * Reserves one AI generation for the current month, enforcing the Free plan's
 * cap. Pro (unlimited) always passes without touching the counter. Call once at
 * the start of an AI action: the credit is consumed on attempt, which is
 * equivalent to "on success" here because every AI flow has a deterministic
 * fallback and so always returns a result (nothing to refund).
 *
 * Reserving up front (rather than recording afterward) also avoids a second
 * entitlements/subscription read per generation.
 */
export async function consumeAiCredit(userId: string): Promise<QuotaCheck> {
  const { aiMonthlyLimit } = await getEntitlements(userId);
  if (aiMonthlyLimit === null) return { ok: true };

  const used = await getUsage(userId);
  if (used >= aiMonthlyLimit) return { ok: false, limit: aiMonthlyLimit, used };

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
