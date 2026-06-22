import { and, asc, count, desc, eq, gte, isNotNull } from "drizzle-orm";
import { format, parseISO, startOfWeek, subDays, subWeeks } from "date-fns";

import { db } from "@/db";
import { reviewCycles, wins } from "@/db/schema";
import { today } from "@/lib/format";
import { weeklyStreak } from "@/lib/queries/insights";

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

export async function getDashboardData(userId: string) {
  const startOfMonth = format(new Date(), "yyyy-MM-01");

  const [categoryRows, recentWins, nextCycleRows, dateRows] = await Promise.all([
    db
      .select({ category: wins.impactCategory, value: count() })
      .from(wins)
      .where(eq(wins.userId, userId))
      .groupBy(wins.impactCategory)
      .orderBy(desc(count())),
    db.query.wins.findMany({
      where: eq(wins.userId, userId),
      orderBy: [desc(wins.winDate), desc(wins.createdAt)],
      limit: 5,
      with: { project: { columns: { id: true, name: true } } },
    }),
    db
      .select()
      .from(reviewCycles)
      .where(
        and(
          eq(reviewCycles.userId, userId),
          isNotNull(reviewCycles.reviewDate),
          gte(reviewCycles.reviewDate, today()),
        ),
      )
      .orderBy(asc(reviewCycles.reviewDate))
      .limit(1),
    db
      .select({ winDate: wins.winDate })
      .from(wins)
      .where(eq(wins.userId, userId)),
  ]);

  const now = new Date();
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd");
  const twoWeeksAgo = format(subDays(now, 14), "yyyy-MM-dd");
  const winDates = dateRows.map((r) => r.winDate);
  const recentActivity = weeklyBuckets(winDates, now, 12);

  return {
    // Derived from dateRows (already fetched) instead of two extra COUNT queries.
    totalWins: winDates.length,
    winsThisMonth: winDates.filter((d) => d >= startOfMonth).length,
    topCategories: categoryRows.slice(0, 4),
    recentWins,
    nextReviewCycle: nextCycleRows[0] ?? null,
    streakWeeks: weeklyStreak(winDates, today()),
    winsThisWeek: winDates.filter((d) => d >= weekStart).length,
    winsLast14Days: winDates.filter((d) => d >= twoWeeksAgo).length,
    recentActivity,
    winsRecentWeeks: recentActivity.reduce((a, b) => a + b, 0),
  };
}

/** Per-week win counts for the last `weeks` ISO weeks (oldest → newest). */
function weeklyBuckets(winDates: string[], now: Date, weeks: number): number[] {
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const index = new Map<string, number>();
  const buckets = Array<number>(weeks).fill(0);
  for (let i = 0; i < weeks; i++) {
    const key = format(subWeeks(start, weeks - 1 - i), "yyyy-MM-dd");
    index.set(key, i);
  }
  for (const d of winDates) {
    try {
      const key = format(startOfWeek(parseISO(d), { weekStartsOn: 1 }), "yyyy-MM-dd");
      const at = index.get(key);
      if (at !== undefined) buckets[at] += 1;
    } catch {
      /* ignore unparseable dates */
    }
  }
  return buckets;
}
