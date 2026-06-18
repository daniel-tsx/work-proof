import { and, asc, count, desc, eq, gte, isNotNull } from "drizzle-orm";
import { format, startOfWeek, subDays } from "date-fns";

import { db } from "@/db";
import { reviewCycles, wins } from "@/db/schema";
import { today } from "@/lib/format";
import { weeklyStreak } from "@/lib/queries/insights";

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;

export async function getDashboardData(userId: string) {
  const startOfMonth = format(new Date(), "yyyy-MM-01");

  const [
    totalRow,
    monthRow,
    categoryRows,
    recentWins,
    nextCycleRows,
    dateRows,
  ] = await Promise.all([
    db
      .select({ value: count() })
      .from(wins)
      .where(eq(wins.userId, userId)),
    db
      .select({ value: count() })
      .from(wins)
      .where(and(eq(wins.userId, userId), gte(wins.winDate, startOfMonth))),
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
    totalWins: totalRow[0]?.value ?? 0,
    winsThisMonth: monthRow[0]?.value ?? 0,
    topCategories: categoryRows.slice(0, 4),
    recentWins,
    nextReviewCycle: nextCycleRows[0] ?? null,
    streakWeeks: weeklyStreak(winDates, today()),
    winsThisWeek: winDates.filter((d) => d >= weekStart).length,
    winsLast14Days: winDates.filter((d) => d >= twoWeeksAgo).length,
  };
}
