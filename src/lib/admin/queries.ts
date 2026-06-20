import { count, gt, gte, sql } from "drizzle-orm";
import { format, startOfDay, subDays } from "date-fns";

import { db } from "@/db";
import {
  generatedDocs,
  projects,
  reviewCycles,
  session,
  subscriptions,
  user,
  wins,
} from "@/db/schema";
import { isBillingConfigured } from "@/lib/billing/config";
import { intervalForVariant, planFromSubscription } from "@/lib/billing/plans";

export type AdminOverview = Awaited<ReturnType<typeof getAdminOverview>>;
export type TimePoint = { date: string; value: number };

/** Labels for the last `n` days, oldest → newest, as `yyyy-MM-dd`. */
function lastNDays(n: number): string[] {
  const now = new Date();
  return Array.from({ length: n }, (_, i) =>
    format(subDays(now, n - 1 - i), "yyyy-MM-dd"),
  );
}

/** Buckets timestamped rows into a per-day series over the given day labels. */
function bucketByDay(rows: { createdAt: Date }[], days: string[]): TimePoint[] {
  const counts = new Map(days.map((d) => [d, 0]));
  for (const row of rows) {
    const key = format(row.createdAt, "yyyy-MM-dd");
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return days.map((date) => ({ date, value: counts.get(date) ?? 0 }));
}

/**
 * Platform-wide metrics for the admin overview. Not owner-scoped — these are
 * cross-account aggregates that only `requireAdmin()` callers should reach.
 */
export async function getAdminOverview() {
  const now = new Date();
  const since7 = subDays(now, 7);
  const since30 = subDays(now, 30);
  const seriesDays = lastNDays(14);
  const seriesSince = startOfDay(subDays(now, 13));
  const billingEnabled = isBillingConfigured();

  const [
    [userAgg],
    [winAgg],
    [projectAgg],
    [cycleAgg],
    [docAgg],
    [sessionAgg],
    userSeriesRows,
    winSeriesRows,
    subs,
  ] = await Promise.all([
    db
      .select({
        total: count(),
        verified:
          sql<number>`count(*) filter (where ${user.emailVerified})`.mapWith(
            Number,
          ),
        new7: sql<number>`count(*) filter (where ${user.createdAt} >= ${since7})`.mapWith(
          Number,
        ),
        new30:
          sql<number>`count(*) filter (where ${user.createdAt} >= ${since30})`.mapWith(
            Number,
          ),
      })
      .from(user),
    db
      .select({
        total: count(),
        new7: sql<number>`count(*) filter (where ${wins.createdAt} >= ${since7})`.mapWith(
          Number,
        ),
        new30:
          sql<number>`count(*) filter (where ${wins.createdAt} >= ${since30})`.mapWith(
            Number,
          ),
      })
      .from(wins),
    db.select({ total: count() }).from(projects),
    db.select({ total: count() }).from(reviewCycles),
    db.select({ total: count() }).from(generatedDocs),
    db.select({ active: count() }).from(session).where(gt(session.expiresAt, now)),
    db
      .select({ createdAt: user.createdAt })
      .from(user)
      .where(gte(user.createdAt, seriesSince)),
    db
      .select({ createdAt: wins.createdAt })
      .from(wins)
      .where(gte(wins.createdAt, seriesSince)),
    billingEnabled
      ? db.select().from(subscriptions)
      : Promise.resolve([] as (typeof subscriptions.$inferSelect)[]),
  ]);

  let activeSubscribers = 0;
  let estMonthlyRevenue = 0;
  const statusCounts: Record<string, number> = {};
  for (const sub of subs) {
    statusCounts[sub.status] = (statusCounts[sub.status] ?? 0) + 1;
    if (planFromSubscription(sub) === "pro") {
      activeSubscribers += 1;
      const interval = intervalForVariant(sub.variantId);
      if (interval === "month") estMonthlyRevenue += 9;
      else if (interval === "year") estMonthlyRevenue += 90 / 12;
    }
  }

  return {
    billingEnabled,
    users: {
      total: userAgg.total,
      verified: userAgg.verified,
      unverified: userAgg.total - userAgg.verified,
      new7: userAgg.new7,
      new30: userAgg.new30,
    },
    wins: { total: winAgg.total, new7: winAgg.new7, new30: winAgg.new30 },
    content: {
      projects: projectAgg.total,
      reviewCycles: cycleAgg.total,
      generatedDocs: docAgg.total,
    },
    activeSessions: sessionAgg.active,
    subscriptions: {
      total: subs.length,
      activeSubscribers,
      estMonthlyRevenue: Math.round(estMonthlyRevenue),
      statusCounts,
    },
    signupSeries: bucketByDay(userSeriesRows, seriesDays),
    winSeries: bucketByDay(winSeriesRows, seriesDays),
  };
}
