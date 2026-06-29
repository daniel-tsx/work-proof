import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { goals, learningEntries } from "@/db/schema";

/** All of a user's goals, most recently updated first. */
export async function listGoals(userId: string) {
  return db
    .select()
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(desc(goals.updatedAt));
}

/**
 * A single owned goal plus the learning entries linked to it (or undefined if
 * not found/owned). Linked wins are resolved separately via `listWinsByIds`
 * because `linkedWinIds` is a jsonb array, not a relation.
 */
export async function getGoal(id: string, userId: string) {
  return db.query.goals.findFirst({
    where: and(eq(goals.id, id), eq(goals.userId, userId)),
    with: {
      learningEntries: {
        orderBy: [desc(learningEntries.entryDate), desc(learningEntries.createdAt)],
      },
    },
  });
}

/** Lightweight list of goals for select inputs (learning entry → goal). */
export async function listGoalOptions(userId: string) {
  return db
    .select({ id: goals.id, title: goals.title })
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(desc(goals.updatedAt));
}
