import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FREE_AI_MONTHLY_LIMIT, PRO_PRICING } from "@/lib/billing/plans";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Cookd is free to start — capture unlimited wins and prep reviews. Upgrade to Pro for unlimited AI, premium exports, and custom promotion rubrics.",
  alternates: { canonical: "/pricing" },
};

// Prices come from src/lib/billing/plans.ts (single source of truth), so the
// marketing page can't drift from what checkout actually charges.
// TODO (founder): confirm $9.99/mo and $99/yr are final and that billing is
// turned on (LEMONSQUEEZY_* env vars) before pointing real traffic at Pro.

const FREE_FEATURES = [
  "Unlimited wins, projects & review cycles",
  `${FREE_AI_MONTHLY_LIMIT} AI generations a month`,
  "Promotion readiness against the default Cookd rubric",
  "Markdown copy & download of any brag doc",
  "Private, single-user by design",
];

const PRO_FEATURES = [
  {
    title: "Unlimited AI",
    body: "Draft, strengthen, and generate as much as you need — no monthly ceiling the week before a review.",
  },
  {
    title: "Premium exports",
    body: "Polished PDF export plus formatted copy you can paste straight into Google Docs, Notion, or your review tool.",
  },
  {
    title: "Custom promotion rubrics",
    body: "Map your wins against your own company's leveling framework — not just a generic one — to see exactly where you stand.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Cookd Pro",
  description:
    "Pro plan for Cookd — unlimited AI, premium PDF and formatted exports, and custom promotion rubrics.",
  brand: { "@type": "Brand", name: "Cookd" },
  offers: {
    "@type": "AggregateOffer",
    priceCurrency: "USD",
    lowPrice: "0",
    highPrice: PRO_PRICING.month.price.replace(/[^0-9.]/g, ""),
    offerCount: 2,
    url: `${SITE_URL}/pricing`,
  },
};

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <section className="relative overflow-hidden border-b border-border/60">
        <span className="wp-grain" aria-hidden />
        <div className="relative mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6 lg:py-20 lg:px-8">
          <Reveal as="div" y={10}>
            <span className="inline-flex items-center gap-2 ledger-label">
              <span className="h-px w-6 bg-brass" />
              Pricing
              <span className="h-px w-6 bg-brass" />
            </span>
          </Reveal>
          <Reveal as="h1" delay={0.06}>
            <span className="mt-4 block font-display text-4xl font-medium tracking-tight text-balance text-letterpress sm:text-5xl">
              Start free. Upgrade when a review is on the line.
            </span>
          </Reveal>
          <Reveal as="p" delay={0.12}>
            <span className="mx-auto mt-4 block max-w-xl text-lg text-muted-foreground text-pretty">
              Capturing your work is always free. Pro unlocks the AI and export
              power you want exactly when promotion or review season hits.
            </span>
          </Reveal>
        </div>
      </section>

      {/* Plans — one hairline-divided container, not two floating cards */}
      <section>
        <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
          <Reveal className="overflow-hidden rounded-3xl border border-border bg-card shadow-archive">
            <div className="grid divide-y divide-border lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              {/* Free */}
              <div className="flex flex-col gap-6 p-8 sm:p-10">
                <div className="flex flex-col gap-1.5">
                  <span className="ledger-label">Free</span>
                  <p className="text-sm text-muted-foreground">
                    For building the habit and getting value on day one.
                  </p>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-medium tracking-tight tabular-nums">
                    $0
                  </span>
                  <span className="text-muted-foreground">forever</span>
                </div>
                <Button variant="outline" render={<Link href="/signup" />}>
                  Start free
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <ul className="flex flex-col gap-3 border-t border-border/60 pt-6 text-sm">
                  {FREE_FEATURES.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Pro */}
              <div className="relative flex flex-col gap-6 bg-secondary/30 p-8 ring-1 ring-inset ring-brass/30 sm:p-10">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <span className="ledger-label text-brass">Pro</span>
                    <p className="text-sm text-muted-foreground">
                      For when a promotion, raise, or review is on the line.
                    </p>
                  </div>
                  <Badge variant="brass">{PRO_PRICING.year.note}</Badge>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-5xl font-medium tracking-tight tabular-nums">
                      {PRO_PRICING.month.price}
                    </span>
                    <span className="text-muted-foreground">
                      {PRO_PRICING.month.suffix}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    or{" "}
                    <span className="text-foreground tabular-nums">
                      {PRO_PRICING.year.price}
                      {PRO_PRICING.year.suffix}
                    </span>{" "}
                    billed annually
                  </p>
                </div>
                <Button render={<Link href="/signup" />}>
                  Start free, upgrade anytime
                  <ArrowRight data-icon="inline-end" />
                </Button>
                <ul className="flex flex-col gap-4 border-t border-border/60 pt-6">
                  <li className="text-sm font-medium text-foreground">
                    Everything in Free, plus:
                  </li>
                  {PRO_FEATURES.map((f) => (
                    <li key={f.title} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-brass" />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">
                          {f.title}
                        </span>
                        <span className="text-sm text-muted-foreground text-pretty">
                          {f.body}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>

          <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted-foreground text-pretty">
            &ldquo;AI generations&rdquo; means Quick Capture, Strengthen a win,
            Promotion prep, and brag-doc generation. Capturing wins by hand is
            never limited — and every AI feature has a deterministic fallback, so
            Cookd stays useful even with no AI key configured.
          </p>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="border-t border-border/60 bg-secondary/30">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-20 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2">
            <PricingNote title="Can I cancel anytime?">
              Yes. Cancel from your account and keep Pro until the end of your
              billing period, then move to Free — your data stays intact. See the{" "}
              <Link
                href="/refund-policy"
                className="text-foreground underline underline-offset-4 hover:text-primary"
              >
                Refund &amp; Cancellation Policy
              </Link>
              .
            </PricingNote>
            <PricingNote title="What happens to my wins if I downgrade?">
              Nothing is deleted. You keep full access to your record on Free;
              only Pro-only features (unlimited AI, premium exports, custom
              rubrics) become unavailable.
            </PricingNote>
            <PricingNote title="Do I need a credit card to start?">
              No. The Free plan needs no card. You only enter payment details if
              and when you choose to upgrade to Pro.
            </PricingNote>
            <PricingNote title="Who handles payment?">
              Lemon Squeezy, as merchant of record. Invoices and your payment
              method live in their customer portal, reachable from your Billing
              page.
            </PricingNote>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
            Your next review is closer than it feels.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground text-pretty">
            Start a private record of your impact today — free, no card, takes a
            minute.
          </p>
          <Button size="lg" className="mt-6" render={<Link href="/signup" />}>
            Start tracking wins
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </section>
    </>
  );
}

function PricingNote({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground text-pretty">{children}</p>
    </div>
  );
}
