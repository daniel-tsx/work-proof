import { and, desc, eq, ne } from "drizzle-orm";

import { db } from "@/db";
import { learningEntries } from "@/db/schema";

/** All of a user's learning entries, most recent first. */
export async function listLearningEntries(userId: string) {
  return db
    .select()
    .from(learningEntries)
    .where(eq(learningEntries.userId, userId))
    .orderBy(desc(learningEntries.entryDate), desc(learningEntries.createdAt));
}

/**
 * A single owned learning entry plus its linked goal (or undefined if not
 * found/owned). Linked wins are resolved separately via `listWinsByIds`.
 */
export async function getLearningEntry(id: string, userId: string) {
  return db.query.learningEntries.findFirst({
    where: and(
      eq(learningEntries.id, id),
      eq(learningEntries.userId, userId),
    ),
    with: {
      goal: { columns: { id: true, title: true } },
    },
  });
}

/**
 * Other owned learning entries for the same skill (excluding `excludeId`), most
 * recent first — context for the AI learning-to-skill synthesis. Owner-scoped.
 */
export async function listLearningBySkill(
  userId: string,
  skill: string,
  excludeId: string,
) {
  return db
    .select({
      title: learningEntries.title,
      skill: learningEntries.skill,
      sourceType: learningEntries.sourceType,
      summary: learningEntries.summary,
      lesson: learningEntries.lesson,
      nextStep: learningEntries.nextStep,
    })
    .from(learningEntries)
    .where(
      and(
        eq(learningEntries.userId, userId),
        eq(learningEntries.skill, skill),
        ne(learningEntries.id, excludeId),
      ),
    )
    .orderBy(desc(learningEntries.entryDate), desc(learningEntries.createdAt))
    .limit(20);
}
