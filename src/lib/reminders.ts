import * as Sentry from "@sentry/nextjs";
import { and, eq, isNull, lt, ne, or } from "drizzle-orm";

import { db } from "@/db";
import { profiles } from "@/db/schema";
import { captureReminderEmail, sendEmail } from "@/lib/email";
import {
  getUsersDueForReminder,
  type DueReminder,
} from "@/lib/queries/reminders";
import { SITE_URL } from "@/lib/seo";

/**
 * Sends a capture-reminder email to every user who is due (see
 * `getUsersDueForReminder`). Each recipient is claimed atomically before
 * sending, so overlapping cron invocations cannot send duplicates. A failed
 * send releases that claim for the next run. Per-user errors are isolated.
 */
export async function sendCaptureReminders(
  now: Date = new Date(),
): Promise<{ sent: number; failed: number }> {
  const due = await getUsersDueForReminder(now);
  let sent = 0;
  let failed = 0;

  for (const recipient of due) {
    const claimed = await claimReminder(recipient, now);
    if (!claimed) continue;

    try {
      await sendEmail({
        to: recipient.email,
        ...captureReminderEmail({
          name: recipient.name,
          cadence: recipient.cadence,
          url: `${SITE_URL}/wins/quick`,
          settingsUrl: `${SITE_URL}/settings`,
        }),
      });
      sent += 1;
    } catch (error) {
      try {
        await releaseReminderClaim(recipient, now);
      } catch (releaseError) {
        console.error("[reminders] failed to release a reminder claim");
        Sentry.captureException(releaseError);
      }
      failed += 1;
      console.error("[reminders] failed to send a capture reminder");
      Sentry.captureException(error);
    }
  }

  return { sent, failed };
}

const DAY_MS = 24 * 60 * 60 * 1000;
const CADENCE_DAYS: Record<string, number> = { weekly: 7, biweekly: 14 };

/** Atomic per-recipient lease using the existing reminder timestamp. */
async function claimReminder(recipient: DueReminder, now: Date): Promise<boolean> {
  const days = CADENCE_DAYS[recipient.cadence];
  if (!days) return false;
  const cutoff = new Date(now.getTime() - days * DAY_MS);

  const [claimed] = await db
    .insert(profiles)
    .values({
      userId: recipient.userId,
      captureReminderCadence: recipient.cadence,
      lastReminderSentAt: now,
    })
    .onConflictDoUpdate({
      target: profiles.userId,
      set: { lastReminderSentAt: now, updatedAt: now },
      setWhere: and(
        ne(profiles.captureReminderCadence, "off"),
        eq(profiles.captureReminderCadence, recipient.cadence),
        or(
          isNull(profiles.lastReminderSentAt),
          lt(profiles.lastReminderSentAt, cutoff),
        ),
      ),
    })
    .returning({ userId: profiles.userId });

  return Boolean(claimed);
}

/** Restore the prior stamp only if this run still owns the claim. */
async function releaseReminderClaim(recipient: DueReminder, claimedAt: Date) {
  await db
    .update(profiles)
    .set({
      lastReminderSentAt: recipient.lastReminderSentAt,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(profiles.userId, recipient.userId),
        eq(profiles.lastReminderSentAt, claimedAt),
      ),
    );
}
