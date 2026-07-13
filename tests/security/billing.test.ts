import assert from "node:assert/strict";
import test from "node:test";

import { billingEnv } from "@/lib/billing/config";
import {
  entitlementsFor,
  FREE_AI_MONTHLY_LIMIT,
  planFromSubscription,
} from "@/lib/billing/plans";

test("Free and Pro quotas remain separate from abuse rate limits", () => {
  assert.equal(entitlementsFor("free").aiMonthlyLimit, FREE_AI_MONTHLY_LIMIT);
  assert.equal(entitlementsFor("pro").aiMonthlyLimit, null);
});

test("only configured Pro variants grant Pro entitlements", () => {
  const previous = {
    monthly: billingEnv.proMonthlyVariantId,
    annual: billingEnv.proAnnualVariantId,
  };

  try {
    billingEnv.proMonthlyVariantId = "pro-monthly";
    billingEnv.proAnnualVariantId = "pro-annual";

    assert.equal(
      planFromSubscription({
        status: "active",
        endsAt: null,
        variantId: "pro-monthly",
      }),
      "pro",
    );
    assert.equal(
      planFromSubscription({
        status: "active",
        endsAt: null,
        variantId: "unrecognized-cheap-variant",
      }),
      "free",
    );

    billingEnv.proMonthlyVariantId = "";
    billingEnv.proAnnualVariantId = "";
    assert.equal(
      planFromSubscription({ status: "active", endsAt: null, variantId: "" }),
      "free",
    );
  } finally {
    billingEnv.proMonthlyVariantId = previous.monthly;
    billingEnv.proAnnualVariantId = previous.annual;
  }
});
