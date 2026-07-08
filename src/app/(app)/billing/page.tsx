import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import {
  BillingPanel,
  type BillingView,
} from "@/components/billing/billing-panel";
import { intervalForVariant, PRO_PRICING } from "@/lib/billing/plans";
import { getBillingStatus } from "@/lib/billing/queries";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const user = await requireUser();
  const [status, sp] = await Promise.all([
    getBillingStatus(user.id),
    searchParams,
  ]);

  if (!status.billingEnabled) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader
          eyebrow="Account"
          title="Billing"
          description="Plans and billing for Cookd."
        />
        <div className="flex items-start gap-3 rounded-xl border border-brass/30 bg-brass/5 p-4">
          <BadgeCheck className="size-5 shrink-0 text-brass" />
          <div className="flex flex-col gap-1">
            <p className="font-medium">Everything&rsquo;s included</p>
            <p className="text-sm text-muted-foreground">
              No payment provider is configured on this Cookd instance, so every
              feature is available with no plan limits.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { plan, subscription, usage, entitlements } = status;
  const isPro = plan === "pro";

  const view: BillingView = {
    plan,
    statusLabel: isPro ? (subscription?.statusFormatted ?? "Active") : null,
    interval: isPro ? intervalForVariant(subscription?.variantId) : null,
    renewsAt: subscription?.renewsAt ?? null,
    endsAt: subscription?.endsAt ?? null,
    trialEndsAt: subscription?.trialEndsAt ?? null,
    cardBrand: subscription?.cardBrand ?? null,
    cardLastFour: subscription?.cardLastFour ?? null,
    cancelled: isPro && subscription?.status === "cancelled",
    pastDue: subscription?.status === "past_due",
    usage: { used: usage.aiGenerations, limit: entitlements.aiMonthlyLimit },
    pricing: {
      month: {
        price: PRO_PRICING.month.price,
        suffix: PRO_PRICING.month.suffix,
        note: PRO_PRICING.month.note,
      },
      year: {
        price: PRO_PRICING.year.price,
        suffix: PRO_PRICING.year.suffix,
        note: PRO_PRICING.year.note,
      },
    },
    checkoutSuccess: sp.checkout === "success",
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Account"
        title="Billing"
        description="Manage your Cookd plan, usage, and payment method."
      />
      <BillingPanel {...view} />
    </div>
  );
}
