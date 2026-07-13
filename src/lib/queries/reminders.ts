import { and, eq, isNull, max, ne, or } from "drizzle-orm";

import { db } from "@/db";
import { profiles, user, wins } from "@/db/schema";

export type DueReminder = {
  userId: string;
  email: string;
  name: string;
  cadence: string;
  lastReminderSentAt: Date | null;
};

/** Idle threshold per cadence. "off" is excluded entirely (no email). */
const CADENCE_DAYS: Record<string, number> = { weekly: 7, biweekly: 14 };
const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_REMINDERS_PER_RUN = 200;

/**
 * Users who should receive a capture-reminder email now: email-verified, cadence
 * not "off", idle past their threshold, and not already reminded within the same
 * window. "Idle" uses the newest win's `createdAt` (when it was logged, so
 * back-dated/backfilled wins still count as recent activity), falling back to the
 * account's signup date so brand-new accounts aren't nagged.
 */
export async function getUsersDueForReminder(now: Date): Promise<DueReminder[]> {
  const rows = await db
    .select({
      userId: user.id,
      email: user.email,
      name: user.name,
      cadence: profiles.captureReminderCadence,
      createdAt: user.createdAt,
      lastReminderSentAt: profiles.lastReminderSentAt,
      lastWinAt: max(wins.createdAt),
    })
    .from(user)
    .leftJoin(profiles, eq(profiles.userId, user.id))
    .leftJoin(wins, eq(wins.userId, user.id))
    .where(
      and(
        eq(user.emailVerified, true),
        // No profile row yet → treat as the default "weekly" (eligible);
        // an explicit "off" is the only thing that opts out.
        or(
          isNull(profiles.captureReminderCadence),
          ne(profiles.captureReminderCadence, "off"),
        ),
      ),
    )
    .groupBy(
      user.id,
      user.email,
      user.name,
      profiles.captureReminderCadence,
      user.createdAt,
      profiles.lastReminderSentAt,
    );

  const due: DueReminder[] = [];
  for (const row of rows) {
    const cadence = row.cadence ?? "weekly";
    const days = CADENCE_DAYS[cadence];
    if (!days) continue;
    const windowMs = days * DAY_MS;

    const lastActivityAt = new Date(row.lastWinAt ?? row.createdAt);
    if (now.getTime() - lastActivityAt.getTime() < windowMs) continue;

    if (
      row.lastReminderSentAt &&
      now.getTime() - new Date(row.lastReminderSentAt).getTime() < windowMs
    ) {
      continue;
    }

    due.push({
      userId: row.userId,
      email: row.email,
      name: row.name,
      cadence,
      lastReminderSentAt: row.lastReminderSentAt,
    });
    if (due.length >= MAX_REMINDERS_PER_RUN) break;
  }

  return due;
}
