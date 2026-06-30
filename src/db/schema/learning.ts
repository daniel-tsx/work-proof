import {
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { goals } from "./goals";

/**
 * A learning / skill-growth entry — something the user studied, read, built, or
 * was taught, kept as career-growth evidence (not a general notes app).
 * `sourceType` (course | book | project | mentorship | experiment | article |
 * other) is validated in app code rather than a pg enum.
 *
 * `linkedWinIds` ties the learning to the wins it produced; `goalId` optionally
 * connects it to the goal it advances.
 */
export const learningEntries = pgTable(
  "learning_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    entryDate: date("entry_date", { mode: "string" }).notNull(),
    skill: text("skill"),
    sourceType: text("source_type").notNull().default("other"),
    summary: text("summary"),
    lesson: text("lesson"),
    nextStep: text("next_step"),
    linkedWinIds: jsonb("linked_win_ids").$type<string[]>().notNull().default([]),
    goalId: uuid("goal_id").references(() => goals.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("learning_entries_user_id_idx").on(table.userId),
    index("learning_entries_goal_id_idx").on(table.goalId),
  ],
);

export type LearningEntry = typeof learningEntries.$inferSelect;
export type NewLearningEntry = typeof learningEntries.$inferInsert;
