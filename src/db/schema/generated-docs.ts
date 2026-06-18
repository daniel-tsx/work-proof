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
 * A generated career artifact (brag doc, review draft, resume bullets, …).
 * `content` holds editable Markdown. `selectedWinIds` records which wins were
 * used so the doc can be regenerated or audited later.
 */
export const generatedDocs = pgTable("generated_docs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  format: text("format").notNull(),
  content: text("content").notNull(),
  selectedWinIds: jsonb("selected_win_ids").$type<string[]>().notNull().default([]),
  dateRangeStart: date("date_range_start", { mode: "string" }),
  dateRangeEnd: date("date_range_end", { mode: "string" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (table) => [index("generated_docs_user_id_idx").on(table.userId)]);

export type GeneratedDoc = typeof generatedDocs.$inferSelect;
export type NewGeneratedDoc = typeof generatedDocs.$inferInsert;
