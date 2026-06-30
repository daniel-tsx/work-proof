import {
  and,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";

import { db } from "@/db";
import { wins } from "@/db/schema";

export type WinFilters = {
  projectId?: string;
  reviewCycleId?: string;
  category?: string;
  skill?: string;
  from?: string;
  to?: string;
  q?: string;
};

/** Owned wins matching the given filters, newest first, with project name. */
export async function listWins(userId: string, filters: WinFilters = {}) {
  const conditions: SQL[] = [eq(wins.userId, userId)];

  if (filters.projectId) conditions.push(eq(wins.projectId, filters.projectId));
  if (filters.reviewCycleId)
    conditions.push(eq(wins.reviewCycleId, filters.reviewCycleId));
  if (filters.category) conditions.push(eq(wins.impactCategory, filters.category));
  if (filters.from) conditions.push(gte(wins.winDate, filters.from));
  if (filters.to) conditions.push(lte(wins.winDate, filters.to));
  if (filters.skill) {
    // jsonb array containment: skills @> '["<skill>"]'
    conditions.push(sql`${wins.skills} @> ${JSON.stringify([filters.skill])}::jsonb`);
  }
  if (filters.q) {
    // Escape LIKE wildcards so a query like "100%" or "a_b" matches literally
    // (backslash is Postgres's default LIKE/ILIKE escape character).
    const escaped = filters.q.replace(/[\\%_]/g, (ch) => `\\${ch}`);
    const like = `%${escaped}%`;
    const search = or(
      ilike(wins.title, like),
      ilike(wins.impactSummary, like),
      ilike(wins.situation, like),
      ilike(wins.action, like),
      ilike(wins.result, like),
      ilike(wins.notes, like),
    );
    if (search) conditions.push(search);
  }

  return db.query.wins.findMany({
    where: and(...conditions),
    orderBy: [desc(wins.winDate), desc(wins.createdAt)],
    with: { project: { columns: { id: true, name: true } } },
  });
}

/** A single owned win with its project and review cycle. */
export async function getWin(id: string, userId: string) {
  return db.query.wins.findFirst({
    where: and(eq(wins.id, id), eq(wins.userId, userId)),
    with: {
      project: { columns: { id: true, name: true } },
      reviewCycle: { columns: { id: true, name: true } },
    },
  });
}

/**
 * Compact owned-win rows for the given ids, newest first. Used to resolve the
 * `linkedWinIds` array on goals / learning entries into displayable rows. Always
 * owner-scoped, so a stale id from another account can never leak.
 */
export async function listWinsByIds(userId: string, ids: string[]) {
  if (ids.length === 0) return [];
  return db
    .select({
      id: wins.id,
      title: wins.title,
      winDate: wins.winDate,
      impactCategory: wins.impactCategory,
    })
    .from(wins)
    .where(and(eq(wins.userId, userId), inArray(wins.id, ids)))
    .orderBy(desc(wins.winDate), desc(wins.createdAt));
}

/**
 * Owned wins for the given ids with the fields the AI work-memory flows need
 * (goal-evidence analysis, goal summary, learning synthesis). Owner-scoped, so a
 * stale/foreign id can never pull another account's win.
 */
export async function listWinDetailsByIds(userId: string, ids: string[]) {
  if (ids.length === 0) return [];
  return db
    .select({
      id: wins.id,
      title: wins.title,
      winDate: wins.winDate,
      impactCategory: wins.impactCategory,
      impactSummary: wins.impactSummary,
      result: wins.result,
      impactMetric: wins.impactMetric,
      skills: wins.skills,
    })
    .from(wins)
    .where(and(eq(wins.userId, userId), inArray(wins.id, ids)))
    .orderBy(desc(wins.winDate), desc(wins.createdAt));
}

/** Compact owned-win rows for the win multi-select (goal / learning linking). */
export async function listWinsForLinking(userId: string) {
  return db
    .select({
      id: wins.id,
      title: wins.title,
      winDate: wins.winDate,
      impactCategory: wins.impactCategory,
    })
    .from(wins)
    .where(eq(wins.userId, userId))
    .orderBy(desc(wins.winDate), desc(wins.createdAt));
}

/** Distinct skills used across a user's wins (for the skill filter). */
export async function getUsedSkills(userId: string): Promise<string[]> {
  const rows = await db
    .select({ skills: wins.skills })
    .from(wins)
    .where(eq(wins.userId, userId));

  const set = new Set<string>();
  for (const row of rows) for (const s of row.skills) set.add(s);
  return [...set].sort((a, b) => a.localeCompare(b));
}
