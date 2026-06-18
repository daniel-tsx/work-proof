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

/**
 * A project groups related wins (e.g. "Checkout revamp", "Acme client").
 * `status` is validated in app code (active | paused | completed) rather than a
 * pg enum, to keep MVP migrations simple.
 */
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  role: text("role"),
  status: text("status").notNull().default("active"),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [index("projects_user_id_idx").on(table.userId)]);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
