import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { reviewCycles, wins } from "@/db/schema";

/** All of a user's review cycles with win counts. */
export async function listReviewCycles(userId: string) {
  const rows = await db
    .select({
      cycle: reviewCycles,
      winCount: count(wins.id),
    })
    .from(reviewCycles)
    .leftJoin(wins, eq(wins.reviewCycleId, reviewCycles.id))
    .where(eq(reviewCycles.userId, userId))
    .groupBy(reviewCycles.id)
    .orderBy(desc(reviewCycles.createdAt));

  return rows.map((r) => ({ ...r.cycle, winCount: r.winCount }));
}

/** A single owned review cycle with its wins. */
export async function getReviewCycle(id: string, userId: string) {
  return db.query.reviewCycles.findFirst({
    where: and(eq(reviewCycles.id, id), eq(reviewCycles.userId, userId)),
    with: {
      wins: {
        orderBy: [desc(wins.winDate), desc(wins.createdAt)],
      },
    },
  });
}

/** A single owned cycle's id/name/period — for scoping a prep analysis to it. */
export async function getReviewCycleScope(id: string, userId: string) {
  const [row] = await db
    .select({
      id: reviewCycles.id,
      name: reviewCycles.name,
      startDate: reviewCycles.startDate,
      endDate: reviewCycles.endDate,
    })
    .from(reviewCycles)
    .where(and(eq(reviewCycles.id, id), eq(reviewCycles.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** Lightweight list for select inputs. */
export async function listReviewCycleOptions(userId: string) {
  return db
    .select({ id: reviewCycles.id, name: reviewCycles.name })
    .from(reviewCycles)
    .where(eq(reviewCycles.userId, userId))
    .orderBy(desc(reviewCycles.createdAt));
}
