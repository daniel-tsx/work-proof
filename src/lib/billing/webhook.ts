import crypto from "node:crypto";

import { eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { billingEvents, subscriptions, type NewSubscription } from "@/db/schema";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";

import { billingEnv } from "./config";

/** Subscription lifecycle events we act on. Other events are recorded only. */
const SUBSCRIPTION_EVENTS = new Set([
  "subscription_created",
  "subscription_updated",
  "subscription_cancelled",
  "subscription_resumed",
  "subscription_expired",
  "subscription_paused",
  "subscription_unpaused",
]);

export type LemonWebhook = {
  meta: {
    event_name: string;
    custom_data?: { user_id?: string } | null;
  };
  data: { id: string; attributes: Record<string, unknown> };
};

/** The subset of subscription attributes we persist. */
type SubscriptionAttributes = {
  status: string;
  status_formatted?: string | null;
  customer_id?: number | string | null;
  order_id?: number | string | null;
  product_id?: number | string | null;
  variant_id?: number | string | null;
  card_brand?: string | null;
  card_last_four?: string | null;
  renews_at?: string | null;
  ends_at?: string | null;
  trial_ends_at?: string | null;
  updated_at?: string | null;
  first_subscription_item?: { id?: number | string } | null;
};

/** Narrows an arbitrary parsed body to a Lemon Squeezy webhook shape. */
export function webhookHasMeta(obj: unknown): obj is LemonWebhook {
  if (typeof obj !== "object" || obj === null) return false;
  const o = obj as Record<string, unknown>;
  const meta = o.meta as Record<string, unknown> | undefined;
  const data = o.data as Record<string, unknown> | undefined;
  return (
    typeof meta === "object" &&
    meta !== null &&
    typeof meta.event_name === "string" &&
    typeof data === "object" &&
    data !== null &&
    typeof data.id === "string"
  );
}

/**
 * Verifies the `X-Signature` header against the raw request body using
 * HMAC-SHA256 and a constant-time comparison. Returns false on any mismatch,
 * missing secret/header, or length difference.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const secret = billingEnv.webhookSecret;
  if (!secret || !signatureHeader) return false;

  const expected = Buffer.from(
    crypto.createHmac("sha256", secret).update(rawBody).digest("hex"),
    "hex",
  );
  const provided = Buffer.from(signatureHeader, "hex");

  if (expected.length !== provided.length || expected.length === 0) return false;
  return crypto.timingSafeEqual(expected, provided);
}

const toStr = (v: unknown): string | null => (v == null ? null : String(v));

/**
 * Upserts the subscription described by a webhook payload into our DB and
 * returns the resolved owner's user id. Keyed by user (1:1), so processing the
 * same event twice is idempotent. A monotonic guard on Lemon Squeezy's
 * `updated_at` ensures a late/out-of-order event can't overwrite newer state
 * with older state.
 */
async function upsertSubscriptionFromPayload(
  payload: LemonWebhook,
): Promise<string> {
  const lemonSqueezyId = payload.data.id;

  // Resolve the owner: trust checkout custom_data first; otherwise match an
  // existing row by the Lemon Squeezy subscription id (so later updates land).
  let userId = payload.meta.custom_data?.user_id ?? null;
  if (!userId) {
    const existing = await db.query.subscriptions.findFirst({
      where: eq(subscriptions.lemonSqueezyId, lemonSqueezyId),
    });
    userId = existing?.userId ?? null;
  }
  if (!userId) {
    throw new Error(
      `No user_id resolvable for subscription ${lemonSqueezyId}.`,
    );
  }

  const a = payload.data.attributes as SubscriptionAttributes;
  if (a.variant_id == null) {
    throw new Error(`Subscription ${lemonSqueezyId} has no variant_id.`);
  }

  const values: NewSubscription = {
    userId,
    lemonSqueezyId,
    customerId: toStr(a.customer_id),
    orderId: toStr(a.order_id),
    productId: toStr(a.product_id),
    variantId: String(a.variant_id),
    subscriptionItemId: toStr(a.first_subscription_item?.id),
    status: a.status,
    statusFormatted: a.status_formatted ?? null,
    cardBrand: a.card_brand ?? null,
    cardLastFour: a.card_last_four ?? null,
    renewsAt: a.renews_at ?? null,
    endsAt: a.ends_at ?? null,
    trialEndsAt: a.trial_ends_at ?? null,
    lemonSqueezyUpdatedAt: a.updated_at ?? null,
    updatedAt: new Date(),
  };

  await db
    .insert(subscriptions)
    .values(values)
    .onConflictDoUpdate({
      target: subscriptions.userId,
      set: values,
      // Skip provably-stale events: only apply when we have no stored timestamp,
      // the incoming one is missing, or it is newer (ISO 8601 sorts lexically).
      setWhere: sql`
        ${subscriptions.lemonSqueezyUpdatedAt} is null
        or excluded.lemon_squeezy_updated_at is null
        or excluded.lemon_squeezy_updated_at > ${subscriptions.lemonSqueezyUpdatedAt}
      `,
    });

  return userId;
}

/**
 * Processes a verified webhook: applies subscription changes and always records
 * the event to the audit log. Throws on processing failure so the caller can
 * return a non-2xx and let Lemon Squeezy retry.
 */
export async function processWebhook(payload: LemonWebhook): Promise<void> {
  const eventName = payload.meta.event_name;
  const lemonSqueezyId = payload.data.id;
  // Prefer the owner resolved during processing; fall back to checkout metadata.
  let userId = payload.meta.custom_data?.user_id ?? null;

  let processingError: string | null = null;
  try {
    if (SUBSCRIPTION_EVENTS.has(eventName)) {
      userId = await upsertSubscriptionFromPayload(payload);
    }
  } catch (error) {
    processingError = error instanceof Error ? error.message : String(error);
    console.error("[billing] webhook processing failed:", error);
  }

  await db.insert(billingEvents).values({
    eventName,
    lemonSqueezyId,
    userId,
    payload: payload as unknown as Record<string, unknown>,
    processed: processingError === null,
    processingError,
  });

  if (!processingError && SUBSCRIPTION_EVENTS.has(eventName) && userId) {
    // Roll all subscription lifecycle events up under one analytics event,
    // keyed by the resolved owner so it merges with their client identity.
    captureServer(ANALYTICS_EVENTS.subscriptionUpdated, userId, {
      event_name: eventName,
    });
  }

  if (processingError) throw new Error(processingError);
}
