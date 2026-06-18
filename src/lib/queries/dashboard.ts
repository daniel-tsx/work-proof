import { and, asc, count, desc, eq, gte, isNotNull } from "drizzle-orm";
import { format, startOfWeek, subDays } from "date-fns";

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
  };
}
