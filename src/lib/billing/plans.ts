import { billingEnv } from "./config";

export type Plan = "free" | "pro";
export type BillingInterval = "month" | "year";

export type Entitlements = {
  plan: Plan;
  /** Max AI generations per calendar month; `null` = unlimited. */
  aiMonthlyLimit: number | null;
  /** Whether premium brag-doc exports (PDF / formatted copy) are allowed. */
  canExport: boolean;
  /** Whether saving and analyzing against custom promotion rubrics is allowed. */
  canUseCustomRubrics: boolean;
};

/** Free plan's monthly cap on AI generations (Quick Capture, Strengthen, etc.). */
export const FREE_AI_MONTHLY_LIMIT = 10;

const ENTITLEMENTS: Record<Plan, Entitlements> = {
  free: {
    plan: "free",
    aiMonthlyLimit: FREE_AI_MONTHLY_LIMIT,
    canExport: false,
    canUseCustomRubrics: false,
  },
  pro: {
    plan: "pro",
    aiMonthlyLimit: null,
    canExport: true,
    canUseCustomRubrics: true,
  },
};

export function entitlementsFor(plan: Plan): Entitlements {
  return ENTITLEMENTS[plan];
}

/**
 * Display metadata for the Pro plan's two billing intervals. Prices are
 * informational only — the actual charge is whatever the Lemon Squeezy variant
 * is configured to. The `variantId` comes from env and is what checkout /
 * plan-change calls reference.
 */
export const PRO_PRICING: Record<
  BillingInterval,
  {
    interval: BillingInterval;
    variantId: string | undefined;
    price: string;
    suffix: string;
    label: string;
    note?: string;
  }
> = {
  month: {
    interval: "month",
    variantId: billingEnv.proMonthlyVariantId,
    price: "$9.99",
    suffix: "/mo",
    label: "Monthly",
  },
  year: {
    interval: "year",
    variantId: billingEnv.proAnnualVariantId,
    price: "$99",
    suffix: "/yr",
    label: "Annual",
    note: "2 months free",
  },
};

/** Resolves the Lemon Squeezy variant id for a billing interval (or undefined). */
export function variantIdForInterval(
  interval: BillingInterval,
): string | undefined {
  return interval === "month"
    ? billingEnv.proMonthlyVariantId
    : billingEnv.proAnnualVariantId;
}

/** Maps a Lemon Squeezy variant id back to our interval, or null if unknown. */
export function intervalForVariant(
  variantId: string | null | undefined,
): BillingInterval | null {
  if (!variantId) return null;
  if (variantId === billingEnv.proMonthlyVariantId) return "month";
  if (variantId === billingEnv.proAnnualVariantId) return "year";
  return null;
}

/** Lemon Squeezy statuses that grant Pro access (incl. dunning grace). */
const ACTIVE_STATUSES = new Set(["active", "on_trial", "past_due"]);

/**
 * Derives the effective plan from a subscription row (undefined row = Free).
 * A cancelled subscription keeps Pro access until the paid period ends.
 */
export function planFromSubscription(
  sub?: { status: string; endsAt: string | null } | null,
): Plan {
  if (!sub) return "free";
  if (ACTIVE_STATUSES.has(sub.status)) return "pro";
  if (sub.status === "cancelled" && sub.endsAt) {
    return new Date(sub.endsAt).getTime() > Date.now() ? "pro" : "free";
  }
  return "free";
}
