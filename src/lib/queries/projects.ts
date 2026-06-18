import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { projects, wins } from "@/db/schema";

/** All of a user's projects with their win counts, newest activity first. */
export async function listProjects(userId: string) {
  const rows = await db
    .select({
      project: projects,
      winCount: count(wins.id),
    })
    .from(projects)
    .leftJoin(wins, eq(wins.projectId, projects.id))
    .where(eq(projects.userId, userId))
    .groupBy(projects.id)
    .orderBy(desc(projects.updatedAt));

  return rows.map((r) => ({ ...r.project, winCount: r.winCount }));
}

/** A single owned project plus its wins (or undefined if not found/owned). */
export async function getProject(id: string, userId: string) {
  return db.query.projects.findFirst({
    where: and(eq(projects.id, id), eq(projects.userId, userId)),
    with: {
      wins: {
        orderBy: [desc(wins.winDate), desc(wins.createdAt)],
      },
    },
  });
}

/** Lightweight list of projects for select inputs. */
export async function listProjectOptions(userId: string) {
  return db
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(eq(projects.userId, userId))
    .orderBy(desc(projects.updatedAt));
}
