import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

/**
 * A single competency within a saved rubric. `key` is a stable slug used to
 * reference the competency in readiness results; `label`/`description` are what
 * the user sees and how the AI is told to interpret it.
 */
export type RubricCompetency = {
  key: string;
  label: string;
  description: string;
};

/**
 * A user-saved promotion rubric — a custom competency framework for a target
 * track + level. Lets a person run readiness analysis against their own
 * company's rubric instead of (or alongside) Cookd's generic competencies.
 *
 * `sourceText` holds the pasted rubric text / notes the competencies were
 * derived from; it grounds the AI but is never treated as the user's evidence.
 */
export const rubrics = pgTable(
  "rubrics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    track: text("track").notNull().default("ic"),
    targetLevel: text("target_level").notNull().default("senior"),
    sourceText: text("source_text"),
    competencies: jsonb("competencies")
      .$type<RubricCompetency[]>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("rubrics_user_id_idx").on(table.userId)],
);

export type Rubric = typeof rubrics.$inferSelect;
export type NewRubric = typeof rubrics.$inferInsert;
