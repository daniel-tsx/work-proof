"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  CreditCard,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { ConfirmDelete } from "@/components/app/confirm-delete";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  cancelMySubscription,
  changePlan,
  createCheckoutUrl,
  getCustomerPortalUrl,
  resumeMySubscription,
} from "@/lib/billing/actions";
import { formatDate } from "@/lib/format";

type Interval = "month" | "year";

type PriceInfo = { price: string; suffix: string; note?: string };

export type BillingView = {
  plan: "free" | "pro";
  statusLabel: string | null;
  interval: Interval | null;
  renewsAt: string | null;
  endsAt: string | null;
  trialEndsAt: string | null;
  cardBrand: string | null;
  cardLastFour: string | null;
  cancelled: boolean;
  pastDue: boolean;
  usage: { used: number; limit: number | null };
  pricing: Record<Interval, PriceInfo>;
  checkoutSuccess: boolean;
};

const INTERVAL_LABEL: Record<Interval, string> = {
  month: "Monthly",
  year: "Annual",
};

export function BillingPanel(view: BillingView) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // Which control is mid-flight, so only that button shows a spinner.
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (view.checkoutSuccess) {
      toast.success("Welcome to Cookd Pro! Your plan is being activated.");
    }
  }, [view.checkoutSuccess]);

  /** Runs an action that returns a redirect URL (checkout / portal). */
  function runRedirect(
    key: string,
    action: () => Promise<{ ok: boolean; url?: string; error?: string }>,
  ) {
    setBusy(key);
    startTransition(async () => {
      const res = await action();
      if (!res.ok || !res.url) {
        toast.error(res.error ?? "Something went wrong.");
        setBusy(null);
        return;
      }
      window.location.href = res.url;
    });
  }

  /** Runs an in-place action (change plan / resume) and refreshes. */
  function runMutation(
    key: string,
    action: () => Promise<{ ok: boolean; error?: string }>,
    success: string,
  ) {
    setBusy(key);
    startTransition(async () => {
      const res = await action();
      setBusy(null);
      if (!res.ok) {
        toast.error(res.error ?? "Something went wrong.");
        return;
      }
      toast.success(success);
      router.refresh();
    });
  }

  const isPro = view.plan === "pro";
  const otherInterval: Interval = view.interval === "year" ? "month" : "year";

  return (
    <div className="flex flex-col gap-6">
      {/* Current plan -------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <CardTitle className="flex items-center gap-2 text-base">
                {isPro && <Sparkles className="size-4 text-brass" />}
                {isPro ? "Cookd Pro" : "Free plan"}
                {view.interval && (
                  <span className="text-sm font-normal text-muted-foreground">
                    · {INTERVAL_LABEL[view.interval]}
                  </span>
                )}
              </CardTitle>
              <CardDescription>
                {isPro
                  ? "Unlimited AI, custom company rubrics, and premium exports."
                  : "AI is capped each month; custom rubrics and premium exports are Pro-only."}
              </CardDescription>
            </div>
            {view.statusLabel && (
              <Badge variant={view.cancelled || view.pastDue ? "outline" : "brass"}>
                {view.statusLabel}
              </Badge>
            )}
          </div>
        </CardHeader>
        {isPro && (
          <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
            {view.cancelled ? (
              <p className="text-foreground">
                Your plan is cancelled and access ends on{" "}
                <span className="font-medium">{formatDate(view.endsAt)}</span>.
              </p>
            ) : view.trialEndsAt ? (
              <p>
                Trial ends{" "}
                <span className="text-foreground">
                  {formatDate(view.trialEndsAt)}
                </span>
                .
              </p>
            ) : view.renewsAt ? (
              <p>
                Renews{" "}
                <span className="text-foreground">
                  {formatDate(view.renewsAt)}
                </span>
                .
              </p>
            ) : null}
            {view.pastDue && (
              <p className="text-destructive">
                Your last payment failed — please update your payment method to
                keep Pro.
              </p>
            )}
            {view.cardBrand && view.cardLastFour && (
              <p className="flex items-center gap-1.5">
                <CreditCard className="size-3.5" />
                {view.cardBrand} ending {view.cardLastFour}
              </p>
            )}
          </CardContent>
        )}
      </Card>

      {/* Usage --------------------------------------------------------------- */}
      <UsageCard usage={view.usage} />

      {/* Plan actions -------------------------------------------------------- */}
      {isPro ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Manage subscription</CardTitle>
            <CardDescription>
              Change your billing period, update payment, or cancel.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {view.cancelled ? (
                <Button
                  disabled={pending}
                  onClick={() =>
                    runMutation(
                      "resume",
                      resumeMySubscription,
                      "Subscription resumed.",
                    )
                  }
                >
                  {busy === "resume" ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : (
                    <Check data-icon="inline-start" />
                  )}
                  Resume subscription
                </Button>
              ) : (
                <Button
                  variant="outline"
                  disabled={pending}
                  onClick={() =>
                    runMutation(
                      "switch",
                      () => changePlan(otherInterval),
                      `Switched to ${INTERVAL_LABEL[otherInterval].toLowerCase()} billing.`,
                    )
                  }
                >
                  {busy === "switch" ? (
                    <Loader2 className="animate-spin" data-icon="inline-start" />
                  ) : null}
                  Switch to {INTERVAL_LABEL[otherInterval].toLowerCase()} (
                  {view.pricing[otherInterval].price}
                  {view.pricing[otherInterval].suffix})
                </Button>
              )}

              <Button
                variant="outline"
                disabled={pending}
                onClick={() => runRedirect("portal", getCustomerPortalUrl)}
              >
                {busy === "portal" ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <CreditCard data-icon="inline-start" />
                )}
                Manage payment
              </Button>
            </div>

            {!view.cancelled && (
              <>
                <Separator />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    Cancelling keeps Pro until the end of your billing period.
                  </p>
                  <ConfirmDelete
                    action={cancelMySubscription}
                    title="Cancel your subscription?"
                    description="You'll keep Pro access until the end of your current billing period, then move to the Free plan."
                    confirmLabel="Cancel subscription"
                    successMessage="Subscription cancelled."
                    trigger={
                      <Button variant="ghost" className="text-muted-foreground">
                        Cancel
                      </Button>
                    }
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(["month", "year"] as const).map((interval) => (
            <PlanCard
              key={interval}
              interval={interval}
              price={view.pricing[interval]}
              pending={pending}
              busy={busy === `checkout-${interval}`}
              onUpgrade={() =>
                runRedirect(`checkout-${interval}`, () =>
                  createCheckoutUrl(interval),
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function UsageCard({ usage }: { usage: BillingView["usage"] }) {
  const unlimited = usage.limit === null;
  const pct = unlimited
    ? 0
    : Math.min(100, Math.round((usage.used / Math.max(1, usage.limit!)) * 100));
  const atLimit = !unlimited && usage.used >= usage.limit!;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">AI usage this month</CardTitle>
        <CardDescription>
          Quick Capture, Strengthen, Promotion prep, and brag-doc generation.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-sm">
          <span>
            <span className="font-display font-medium tabular-nums">
              {usage.used}
            </span>{" "}
            used
          </span>
          <span className="tabular-nums text-muted-foreground">
            {unlimited ? "Unlimited" : `of ${usage.limit}`}
          </span>
        </div>
        {!unlimited && (
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={usage.limit!}
            aria-valuenow={usage.used}
            aria-valuetext={`${usage.used} of ${usage.limit} used`}
            aria-label="AI generations used this month"
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            {/* Brass reads as "earned" while in-progress; go neutral once the
                allowance is exhausted so a blocked cap isn't painted celebratory. */}
            <div
              className={`h-full rounded-full transition-all ${
                atLimit ? "bg-foreground/50" : "bg-brass"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
        {atLimit && (
          <p className="text-sm text-muted-foreground">
            You&rsquo;ve used all {usage.limit} AI generations this month. They
            reset at the start of next month — or upgrade to Pro for unlimited.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function PlanCard({
  interval,
  price,
  pending,
  busy,
  onUpgrade,
}: {
  interval: Interval;
  price: PriceInfo;
  pending: boolean;
  busy: boolean;
  onUpgrade: () => void;
}) {
  return (
    <Card className={interval === "year" ? "border-brass/40" : undefined}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2 text-base">
          Pro · {INTERVAL_LABEL[interval]}
          {price.note && <Badge variant="brass">{price.note}</Badge>}
        </CardTitle>
        <CardDescription>
          <span className="font-display text-2xl font-medium tabular-nums text-foreground">
            {price.price}
          </span>
          <span className="text-muted-foreground">{price.suffix}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button className="w-full" disabled={pending} onClick={onUpgrade}>
          {busy ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <ArrowUpRight data-icon="inline-start" />
          )}
          Upgrade
        </Button>
      </CardContent>
    </Card>
  );
}
