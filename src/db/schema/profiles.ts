import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { reviewCycles } from "./review-cycles";

/**
 * Per-user settings/profile (1:1 with user). Kept separate from the
 * BetterAuth-managed `user` table so auth internals stay untouched. The user's
 * display name lives on `user.name`; everything else lives here.
 */
export const profiles = pgTable("profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  role: text("role"),
  company: text("company"),
  preferredTone: text("preferred_tone").notNull().default("professional"),
  // In-app capture nudge cadence: off | weekly | biweekly (validated in app code).
  captureReminderCadence: text("capture_reminder_cadence")
    .notNull()
    .default("weekly"),
  // Last time the daily cron emailed a capture reminder. Throttles sends to at
  // most one per cadence window even though the job runs every 24h.
  lastReminderSentAt: timestamp("last_reminder_sent_at"),
  defaultReviewCycleId: uuid("default_review_cycle_id").references(
    () => reviewCycles.id,
    { onDelete: "set null" },
  ),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  index("profiles_default_review_cycle_id_idx").on(table.defaultReviewCycleId),
]);

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
