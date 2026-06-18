import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { projects } from "./projects";
import { reviewCycles } from "./review-cycles";

/**
 * A win is a single piece of career evidence captured using a light
 * situation / action / result structure. The point of every win is to answer
 * "why did this matter?" — captured in `result` and `impactSummary`.
 *
 * `impactCategory` is validated in app code against a fixed list (see
 * lib/constants). Arrays (skills, people, evidence links) are stored as JSON to
 * keep the MVP schema simple.
 */
export const wins = pgTable("wins", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, {
    onDelete: "set null",
  }),
  reviewCycleId: uuid("review_cycle_id").references(() => reviewCycles.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  winDate: date("win_date", { mode: "string" }).notNull(),
  roleContext: text("role_context"),
  situation: text("situation"),
  action: text("action"),
  result: text("result"),
  impactSummary: text("impact_summary"),
  impactCategory: text("impact_category").notNull().default("delivery"),
  impactMetric: text("impact_metric"),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  peopleInvolved: jsonb("people_involved").$type<string[]>().notNull().default([]),
  evidenceLinks: jsonb("evidence_links").$type<string[]>().notNull().default([]),
  notes: text("notes"),
  // 1–5 self-assessed strength / confidence of this piece of evidence.
  strengthScore: integer("strength_score"),
  isPrivate: boolean("is_private").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [
  // Every list/insights/dashboard query is owner-scoped and ordered by date.
  index("wins_user_date_idx").on(table.userId, table.winDate),
  // Project / review-cycle filters and the win-count joins + FK set-null.
  index("wins_project_id_idx").on(table.projectId),
  index("wins_review_cycle_id_idx").on(table.reviewCycleId),
]);

export type Win = typeof wins.$inferSelect;
export type NewWin = typeof wins.$inferInsert;
