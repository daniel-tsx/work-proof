"use server";

import {
  cancelSubscription,
  createCheckout,
  getSubscription,
  updateSubscription,
} from "@lemonsqueezy/lemonsqueezy.js";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

import { billingEnv, configureLemonSqueezy, isBillingConfigured } from "./config";
import { variantIdForInterval, type BillingInterval } from "./plans";

type ActionResult<T = unknown> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

const NOT_AVAILABLE = { ok: false as const, error: "Billing is not available." };
const TOO_MANY = {
  ok: false as const,
  error: "Too many billing requests. Please wait a moment and try again.",
};

/** Loads the signed-in user's subscription row, or null. */
async function ownSubscription(userId: string) {
  return db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  });
}

/**
 * Creates a hosted Lemon Squeezy checkout for a Pro interval and returns its
 * URL. The user id is attached as `custom_data` so the webhook can map the
 * resulting subscription back to the account.
 */
export async function createCheckoutUrl(
  interval: BillingInterval,
): Promise<ActionResult<{ url: string }>> {
  const user = await requireUser();
  if (!isBillingConfigured()) return NOT_AVAILABLE;
  if (interval !== "month" && interval !== "year") {
    return { ok: false, error: "That plan isn't available." };
  }

  const limited = await rateLimit("billing", user.id);
  if (!limited.success) return TOO_MANY;

  const variantId = variantIdForInterval(interval);
  if (!variantId) return { ok: false, error: "That plan isn't available." };

  configureLemonSqueezy();

  // Only redirect back if we have a base URL; an undefined NEXT_PUBLIC_APP_URL
  // would otherwise produce a broken "undefined/billing..." redirect.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  const checkout = await createCheckout(billingEnv.storeId!, variantId, {
    checkoutOptions: { embed: false, media: false, logo: true },
    checkoutData: {
      email: user.email,
      name: user.name,
      custom: { user_id: user.id },
    },
    productOptions: {
      enabledVariants: [Number(variantId)],
      ...(appUrl
        ? { redirectUrl: `${appUrl}/billing?checkout=success` }
        : {}),
      receiptButtonText: "Back to Cookd",
      receiptThankYouNote: "Thanks for upgrading to Cookd Pro!",
    },
  });

  if (checkout.error) return { ok: false, error: checkout.error.message };
  const url = checkout.data?.data.attributes.url;
  if (!url) return { ok: false, error: "Could not start checkout." };
  return { ok: true, url };
}

/**
 * Upgrades or downgrades the user's subscription by switching its variant
 * (monthly <-> annual). Lemon Squeezy prorates by default. The webhook will
 * confirm the change; we also write the returned state immediately for a
 * responsive UI.
 */
export async function changePlan(
  interval: BillingInterval,
): Promise<ActionResult> {
  const user = await requireUser();
  if (!isBillingConfigured()) return NOT_AVAILABLE;
  if (interval !== "month" && interval !== "year") {
    return { ok: false, error: "That plan isn't available." };
  }

  const limited = await rateLimit("billing", user.id);
  if (!limited.success) return TOO_MANY;

  const variantId = variantIdForInterval(interval);
  if (!variantId) return { ok: false, error: "That plan isn't available." };

  const sub = await ownSubscription(user.id);
  if (!sub) return { ok: false, error: "No active subscription to change." };
  if (sub.variantId === variantId) {
    return { ok: false, error: "You're already on that plan." };
  }

  configureLemonSqueezy();
  const updated = await updateSubscription(sub.lemonSqueezyId, {
    variantId: Number(variantId),
  });
  if (updated.error) return { ok: false, error: updated.error.message };

  const a = updated.data?.data.attributes;
  await db
    .update(subscriptions)
    .set({
      variantId: a?.variant_id != null ? String(a.variant_id) : variantId,
      status: a?.status ?? sub.status,
      statusFormatted: a?.status_formatted ?? sub.statusFormatted,
      renewsAt: a?.renews_at ?? sub.renewsAt,
      endsAt: a?.ends_at ?? sub.endsAt,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.userId, user.id));

  revalidatePath("/billing");
  return { ok: true };
}

/** Cancels the user's subscription (access continues until the period ends). */
export async function cancelMySubscription(): Promise<ActionResult> {
  const user = await requireUser();
  if (!isBillingConfigured()) return NOT_AVAILABLE;

  const limited = await rateLimit("billing", user.id);
  if (!limited.success) return TOO_MANY;

  const sub = await ownSubscription(user.id);
  if (!sub) return { ok: false, error: "No subscription to cancel." };

  configureLemonSqueezy();
  const cancelled = await cancelSubscription(sub.lemonSqueezyId);
  if (cancelled.error) return { ok: false, error: cancelled.error.message };

  const a = cancelled.data?.data.attributes;
  await db
    .update(subscriptions)
    .set({
      status: a?.status ?? "cancelled",
      statusFormatted: a?.status_formatted ?? sub.statusFormatted,
      endsAt: a?.ends_at ?? sub.endsAt,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.userId, user.id));

  revalidatePath("/billing");
  return { ok: true };
}

/** Resumes a subscription that was cancelled but hasn't expired yet. */
export async function resumeMySubscription(): Promise<ActionResult> {
  const user = await requireUser();
  if (!isBillingConfigured()) return NOT_AVAILABLE;

  const limited = await rateLimit("billing", user.id);
  if (!limited.success) return TOO_MANY;

  const sub = await ownSubscription(user.id);
  if (!sub) return { ok: false, error: "No subscription to resume." };

  configureLemonSqueezy();
  const resumed = await updateSubscription(sub.lemonSqueezyId, {
    cancelled: false,
  });
  if (resumed.error) return { ok: false, error: resumed.error.message };

  const a = resumed.data?.data.attributes;
  await db
    .update(subscriptions)
    .set({
      status: a?.status ?? "active",
      statusFormatted: a?.status_formatted ?? sub.statusFormatted,
      endsAt: a?.ends_at ?? null,
      renewsAt: a?.renews_at ?? sub.renewsAt,
      updatedAt: new Date(),
    })
    .where(eq(subscriptions.userId, user.id));

  revalidatePath("/billing");
  return { ok: true };
}

/**
 * Returns a fresh, short-lived Customer Portal URL for the user's subscription,
 * where they can update payment details and manage billing.
 */
export async function getCustomerPortalUrl(): Promise<
  ActionResult<{ url: string }>
> {
  const user = await requireUser();
  if (!isBillingConfigured()) return NOT_AVAILABLE;

  const limited = await rateLimit("billing", user.id);
  if (!limited.success) return TOO_MANY;

  const sub = await ownSubscription(user.id);
  if (!sub) return { ok: false, error: "No subscription found." };

  configureLemonSqueezy();
  const fresh = await getSubscription(sub.lemonSqueezyId);
  if (fresh.error) return { ok: false, error: fresh.error.message };

  const url = fresh.data?.data.attributes.urls?.customer_portal;
  if (!url) return { ok: false, error: "The billing portal is unavailable." };
  return { ok: true, url };
}
