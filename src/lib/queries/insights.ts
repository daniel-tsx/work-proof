import { eq } from "drizzle-orm";
import {
  format,
  getISOWeek,
  getISOWeekYear,
  parseISO,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns";

import { db } from "@/db";
import { projects, wins } from "@/db/schema";
import { impactCategoryLabel } from "@/lib/constants";
import { today } from "@/lib/format";

export type InsightsData = Awaited<ReturnType<typeof getInsights>>;

type Labelled = { label: string; value: number };

const isoWeekKey = (date: Date) => `${getISOWeekYear(date)}-${getISOWeek(date)}`;

/**
 * Number of consecutive ISO weeks (ending at the current or, as a grace, the
 * previous week) that contain at least one win. A forgiving "momentum" metric
 * that doesn't punish the user mid-week.
 */
export function weeklyStreak(winDates: string[], todayStr: string): number {
  const weeks = new Set<string>();
  for (const d of winDates) {
    try {
      weeks.add(isoWeekKey(parseISO(d)));
    } catch {
      /* ignore unparseable dates */
    }
  }
  if (weeks.size === 0) return 0;

  let cursor = startOfWeek(parseISO(todayStr), { weekStartsOn: 1 });
  if (!weeks.has(isoWeekKey(cursor))) cursor = subWeeks(cursor, 1);

  let streak = 0;
  while (weeks.has(isoWeekKey(cursor))) {
    streak += 1;
    cursor = subWeeks(cursor, 1);
  }
  return streak;
}

function monthlyBuckets(winDates: string[], todayStr: string): Labelled[] {
  const now = parseISO(todayStr);
  const buckets: { key: string; label: string; value: number }[] = [];
  const index = new Map<string, number>();

  for (let i = 11; i >= 0; i--) {
    const d = subMonths(now, i);
    const key = format(d, "yyyy-MM");
    index.set(key, buckets.length);
    buckets.push({ key, label: format(d, "MMM"), value: 0 });
  }

  for (const d of winDates) {
    try {
      const key = format(parseISO(d), "yyyy-MM");
      const at = index.get(key);
      if (at !== undefined) buckets[at].value += 1;
    } catch {
      /* ignore */
    }
  }

  return buckets.map(({ label, value }) => ({ label, value }));
}

function countTop(values: string[], limit: number): Labelled[] {
  const counts = new Map<string, number>();
  for (const raw of values) {
    const v = raw.trim();
    if (!v) continue;
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

/** All analytics for the Insights page, computed in app code from owned wins. */
export async function getInsights(userId: string) {
  const [rows, projectRows] = await Promise.all([
    db
      .select({
        winDate: wins.winDate,
        impactCategory: wins.impactCategory,
        skills: wins.skills,
        peopleInvolved: wins.peopleInvolved,
        strengthScore: wins.strengthScore,
        projectId: wins.projectId,
      })
      .from(wins)
      .where(eq(wins.userId, userId)),
    db
      .select({ id: projects.id, name: projects.name })
      .from(projects)
      .where(eq(projects.userId, userId)),
  ]);

  const todayStr = today();
  const winDates = rows.map((r) => r.winDate);
  const projectName = new Map(projectRows.map((p) => [p.id, p.name]));

  // Category distribution
  const categoryCounts = new Map<string, number>();
  for (const r of rows) {
    categoryCounts.set(
      r.impactCategory,
      (categoryCounts.get(r.impactCategory) ?? 0) + 1,
    );
  }
  const categoryDistribution: Labelled[] = [...categoryCounts.entries()]
    .map(([cat, value]) => ({ label: impactCategoryLabel(cat), value }))
    .sort((a, b) => b.value - a.value);

  // Evidence strength mix
  const strength = { strong: 0, solid: 0, early: 0, unrated: 0 };
  for (const r of rows) {
    const s = r.strengthScore;
    if (s == null) strength.unrated += 1;
    else if (s >= 4) strength.strong += 1;
    else if (s === 3) strength.solid += 1;
    else strength.early += 1;
  }
  const strengthMix: Labelled[] = [
    { label: "Strong (4–5)", value: strength.strong },
    { label: "Solid (3)", value: strength.solid },
    { label: "Early (1–2)", value: strength.early },
    { label: "Unrated", value: strength.unrated },
  ].filter((b) => b.value > 0);

  // Top skills + projects
  const topSkills = countTop(rows.flatMap((r) => r.skills), 8);
  const topProjects = countTop(
    rows
      .map((r) => (r.projectId ? projectName.get(r.projectId) : undefined))
      .filter((n): n is string => Boolean(n)),
    5,
  );

  // Distinct collaborators (case-insensitive)
  const people = new Set<string>();
  for (const r of rows)
    for (const p of r.peopleInvolved) {
      const v = p.trim().toLowerCase();
      if (v) people.add(v);
    }

  const startOfThisMonth = format(parseISO(todayStr), "yyyy-MM");
  const winsThisMonth = winDates.filter(
    (d) => safeMonth(d) === startOfThisMonth,
  ).length;

  return {
    totalWins: rows.length,
    winsThisMonth,
    streakWeeks: weeklyStreak(winDates, todayStr),
    collaborators: people.size,
    winsPerMonth: monthlyBuckets(winDates, todayStr),
    categoryDistribution,
    topSkills,
    strengthMix,
    topProjects,
  };
}

function safeMonth(date: string): string {
  try {
    return format(parseISO(date), "yyyy-MM");
  } catch {
    return "";
  }
}
