import { and, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { rubrics } from "@/db/schema";

/** All of a user's saved rubrics, newest first. */
export async function listRubrics(userId: string) {
  return db
    .select()
    .from(rubrics)
    .where(eq(rubrics.userId, userId))
    .orderBy(desc(rubrics.createdAt));
}

/** A single owned rubric, or undefined. */
export async function getRubric(id: string, userId: string) {
  return db.query.rubrics.findFirst({
    where: and(eq(rubrics.id, id), eq(rubrics.userId, userId)),
  });
}

/** Lightweight list for select inputs (id + name + target). */
export async function listRubricOptions(userId: string) {
  return db
    .select({
      id: rubrics.id,
      name: rubrics.name,
      track: rubrics.track,
      targetLevel: rubrics.targetLevel,
    })
    .from(rubrics)
    .where(eq(rubrics.userId, userId))
    .orderBy(desc(rubrics.createdAt));
}
