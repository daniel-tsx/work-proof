import * as Sentry from "@sentry/nextjs";

import { db } from "@/db";
import { profiles } from "@/db/schema";
import { captureReminderEmail, sendEmail } from "@/lib/email";
import { getUsersDueForReminder } from "@/lib/queries/reminders";
import { SITE_URL } from "@/lib/seo";

/**
 * Sends a capture-reminder email to every user who is due (see
 * `getUsersDueForReminder`). `lastReminderSentAt` is stamped only after a
 * successful send, so a failed delivery is retried on the next daily run rather
 * than silently skipped. Per-user errors are isolated so one bad address never
 * aborts the batch.
 */
export async function sendCaptureReminders(
  now: Date = new Date(),
): Promise<{ sent: number; failed: number }> {
  const due = await getUsersDueForReminder(now);
  let sent = 0;
  let failed = 0;

  for (const recipient of due) {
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
      // Upsert: profiles rows are created lazily, so a user we're reminding may
      // not have one yet. Insert (default cadence) or update the throttle stamp.
      await db
        .insert(profiles)
        .values({ userId: recipient.userId, lastReminderSentAt: now })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: { lastReminderSentAt: now, updatedAt: now },
        });
      sent += 1;
    } catch (error) {
      failed += 1;
      console.error(`[reminders] failed to send to ${recipient.userId}:`, error);
      Sentry.captureException(error);
    }
  }

  return { sent, failed };
}
