import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { subscriptions, usageCounters } from "@/db/schema";

import { isBillingConfigured } from "./config";
import {
  entitlementsFor,
  planFromSubscription,
  type Entitlements,
  type Plan,
} from "./plans";

/** UTC `YYYY-MM` bucket used to key monthly usage. */
export function currentPeriod(now = new Date()): string {
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${now.getUTCFullYear()}-${month}`;
}

/** The user's subscription row, or undefined if they're on Free. */
export async function getSubscription(userId: string) {
  return db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  });
}

/** AI generations the user has consumed in the given month (default: now). */
export async function getUsage(
  userId: string,
  period = currentPeriod(),
): Promise<number> {
  const row = await db.query.usageCounters.findFirst({
    where: and(
      eq(usageCounters.userId, userId),
      eq(usageCounters.period, period),
    ),
  });
  return row?.aiGenerations ?? 0;
}

/**
 * Single source of truth for a user's entitlements. When billing isn't
 * configured, everyone gets full (Pro-equivalent) access so the app stays fully
 * usable — gating only bites once Lemon Squeezy is set up.
 */
export async function getEntitlements(userId: string): Promise<Entitlements> {
  if (!isBillingConfigured()) return entitlementsFor("pro");
  const sub = await getSubscription(userId);
  return entitlementsFor(planFromSubscription(sub));
}

export type BillingStatus = {
  billingEnabled: boolean;
  plan: Plan;
  entitlements: Entitlements;
  subscription: Awaited<ReturnType<typeof getSubscription>>;
  usage: { period: string; aiGenerations: number };
};

/** Everything the billing page needs in one read. */
export async function getBillingStatus(userId: string): Promise<BillingStatus> {
  const billingEnabled = isBillingConfigured();
  const period = currentPeriod();
  const [subscription, aiGenerations] = await Promise.all([
    getSubscription(userId),
    getUsage(userId, period),
  ]);
  const plan = billingEnabled ? planFromSubscription(subscription) : "free";
  return {
    billingEnabled,
    plan,
    entitlements: entitlementsFor(plan),
    subscription,
    usage: { period, aiGenerations },
  };
}
