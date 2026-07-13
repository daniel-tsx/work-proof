import { billingEnv } from "./config";

export type Plan = "free" | "pro";
export type BillingInterval = "month" | "year";

export type Entitlements = {
  plan: Plan;
  /**
   * Max AI generations per calendar month; `null` = unlimited. This is the cap
   * that makes Universal Capture (and Quick Capture / Backfill / Strengthen)
   * usable on Free within an allowance and unlimited on Pro — there is no
   * separate "unlimited capture" flag; `aiMonthlyLimit === null` is it.
   */
  aiMonthlyLimit: number | null;
  /** Whether premium brag-doc exports (PDF / formatted copy) are allowed. */
  canExport: boolean;
  /** Whether saving and analyzing against custom promotion rubrics is allowed. */
  canUseCustomRubrics: boolean;
  /**
   * The Pro "work-memory coach" layer over goals: AI goal-evidence analysis and
   * generated goal/review summaries. Manual goal CRUD stays free regardless.
   */
  canUseAdvancedGoalAnalysis: boolean;
  /**
   * Pro AI learning-to-skill synthesis (turn learning entries into a skill-growth
   * statement). Manual learning CRUD stays free regardless.
   */
  canUseLearningSynthesis: boolean;
  /**
   * Pro advanced evidence links: map a goal's evidence onto promotion-prep
   * competencies / a custom rubric. Basic manual links (goal↔win, learning↔win,
   * learning↔goal) stay free.
   */
  canUseAdvancedEvidenceLinks: boolean;
};

/** Free plan's monthly cap on AI generations (Quick Capture, Strengthen, etc.). */
export const FREE_AI_MONTHLY_LIMIT = 10;

const ENTITLEMENTS: Record<Plan, Entitlements> = {
  free: {
    plan: "free",
    aiMonthlyLimit: FREE_AI_MONTHLY_LIMIT,
    canExport: false,
    canUseCustomRubrics: false,
    canUseAdvancedGoalAnalysis: false,
    canUseLearningSynthesis: false,
    canUseAdvancedEvidenceLinks: false,
  },
  pro: {
    plan: "pro",
    aiMonthlyLimit: null,
    canExport: true,
    canUseCustomRubrics: true,
    canUseAdvancedGoalAnalysis: true,
    canUseLearningSynthesis: true,
    canUseAdvancedEvidenceLinks: true,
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
  sub?: { status: string; endsAt: string | null; variantId: string } | null,
): Plan {
  if (!sub) return "free";
  if (
    !sub.variantId ||
    sub.variantId !== billingEnv.proMonthlyVariantId &&
    sub.variantId !== billingEnv.proAnnualVariantId
  ) {
    return "free";
  }
  if (ACTIVE_STATUSES.has(sub.status)) return "pro";
  if (sub.status === "cancelled" && sub.endsAt) {
    return new Date(sub.endsAt).getTime() > Date.now() ? "pro" : "free";
  }
  return "free";
}
