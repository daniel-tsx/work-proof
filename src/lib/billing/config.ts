import { lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";

/**
 * Lemon Squeezy configuration, read once from the environment. All values are
 * optional — billing is a fully optional feature (see `isBillingConfigured`).
 */
export const billingEnv = {
  apiKey: process.env.LEMONSQUEEZY_API_KEY,
  storeId: process.env.LEMONSQUEEZY_STORE_ID,
  webhookSecret: process.env.LEMONSQUEEZY_WEBHOOK_SECRET,
  proMonthlyVariantId: process.env.LEMONSQUEEZY_VARIANT_PRO_MONTHLY,
  proAnnualVariantId: process.env.LEMONSQUEEZY_VARIANT_PRO_ANNUAL,
};

/**
 * Billing is "on" only when every required value is present. Anywhere this is
 * false the app behaves as if billing doesn't exist: no plan gating, the
 * billing UI is hidden, and webhook/checkout calls refuse to run.
 */
export function isBillingConfigured(): boolean {
  return Boolean(
    billingEnv.apiKey &&
      billingEnv.storeId &&
      billingEnv.webhookSecret &&
      billingEnv.proMonthlyVariantId &&
      billingEnv.proAnnualVariantId,
  );
}

let configured = false;

/**
 * Idempotently configures the Lemon Squeezy SDK before any API call. Throws if
 * billing isn't configured — callers must guard with `isBillingConfigured()`
 * first. SDK calls return `{ data, error }`; we surface those, not exceptions,
 * so `onError` only logs.
 */
export function configureLemonSqueezy(): void {
  if (!isBillingConfigured()) {
    throw new Error(
      "Lemon Squeezy is not configured. Set the LEMONSQUEEZY_* env vars.",
    );
  }
  if (configured) return;
  lemonSqueezySetup({
    apiKey: billingEnv.apiKey,
    onError: (error) => {
      console.error("[billing] Lemon Squeezy API error:", error.message);
    },
  });
  configured = true;
}
