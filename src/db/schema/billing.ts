import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

/**
 * A user's Lemon Squeezy subscription (1:1 with user). Free users have no row —
 * the absence of an active subscription *is* the Free plan. Mirrors the
 * subscription object Lemon Squeezy sends in `subscription_*` webhooks.
 *
 * Plan ("free" | "pro") and billing interval are derived from `variantId` via
 * lib/billing/plans, so there is no separate plans table — the Pro variant ids
 * live in env config. Lemon Squeezy date fields are stored as the raw ISO
 * strings it sends (parsed for display only).
 */
export const subscriptions = pgTable("subscriptions", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  // Lemon Squeezy subscription id (the `data.id` in webhook payloads).
  lemonSqueezyId: text("lemon_squeezy_id").notNull().unique(),
  customerId: text("customer_id"),
  orderId: text("order_id"),
  productId: text("product_id"),
  variantId: text("variant_id").notNull(),
  subscriptionItemId: text("subscription_item_id"),
  // Raw Lemon Squeezy status: on_trial | active | paused | past_due | unpaid |
  // cancelled | expired. Entitlements derive from this plus the dates below.
  status: text("status").notNull(),
  statusFormatted: text("status_formatted"),
  cardBrand: text("card_brand"),
  cardLastFour: text("card_last_four"),
  renewsAt: text("renews_at"),
  endsAt: text("ends_at"),
  trialEndsAt: text("trial_ends_at"),
  // Lemon Squeezy's own `updated_at` (ISO 8601). Used as a monotonic guard so a
  // late/out-of-order webhook can't overwrite newer state with older state.
  lemonSqueezyUpdatedAt: text("lemon_squeezy_updated_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;

/**
 * Per-user, per-month usage counters. `period` is a UTC `YYYY-MM` bucket.
 * Enforces the Free plan's AI cap, and also records Pro generations (which are
 * uncapped) so per-user AI usage stays observable on `/billing` and in admin.
 */
export const usageCounters = pgTable(
  "usage_counters",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    period: text("period").notNull(),
    aiGenerations: integer("ai_generations").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.period] })],
);

export type UsageCounter = typeof usageCounters.$inferSelect;

/**
 * Append-only audit log of every verified webhook Lemon Squeezy delivers. Kept
 * for debugging billing disputes and for visibility into delivery/processing.
 * Not tied to the user FK so the trail survives account deletion.
 */
export const billingEvents = pgTable(
  "billing_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventName: text("event_name").notNull(),
    lemonSqueezyId: text("lemon_squeezy_id"),
    userId: text("user_id"),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    processed: boolean("processed").notNull().default(false),
    processingError: text("processing_error"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("billing_events_created_at_idx").on(table.createdAt)],
);

export type BillingEvent = typeof billingEvents.$inferSelect;
export type NewBillingEvent = typeof billingEvents.$inferInsert;
