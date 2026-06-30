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
import { reviewCycles } from "./review-cycles";

/**
 * A personal goal / objective the user is working toward — the forward-looking
 * companion to a win. `status` (active | paused | completed) and `confidence`
 * (low | medium | high) are validated in app code rather than pg enums, to keep
 * MVP migrations simple (same convention as projects/wins).
 *
 * `linkedWinIds` and `skills` are stored as JSON arrays (like wins) so a goal
 * can point at the wins that are evidence toward it without a join table.
 */
export const goals = pgTable(
  "goals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status").notNull().default("active"),
    targetDate: date("target_date", { mode: "string" }),
    successMetric: text("success_metric"),
    confidence: text("confidence").notNull().default("medium"),
    reviewCycleId: uuid("review_cycle_id").references(() => reviewCycles.id, {
      onDelete: "set null",
    }),
    linkedWinIds: jsonb("linked_win_ids").$type<string[]>().notNull().default([]),
    skills: jsonb("skills").$type<string[]>().notNull().default([]),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("goals_user_id_idx").on(table.userId),
    index("goals_review_cycle_id_idx").on(table.reviewCycleId),
  ],
);

export type Goal = typeof goals.$inferSelect;
export type NewGoal = typeof goals.$inferInsert;
