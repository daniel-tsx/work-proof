import type { Metadata } from "next";

import {
  LegalLayout,
  LegalLink,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "How Cookd Pro billing works — cancelling, what happens to your access, and how to request a refund.",
  alternates: { canonical: "/refund-policy" },
};

// TODO (founder/legal review): confirm the refund window and conditions below
// match your Lemon Squeezy store settings. The 14-day window is a sensible
// default for an early-stage product but is a business decision.

export default function RefundPolicyPage() {
  return (
    <LegalLayout
      title="Refund & Cancellation Policy"
      updated="June 25, 2026"
      intro="Cookd Pro is a simple, no-lock-in subscription. Here's exactly what happens when you cancel, and how refunds work."
    >
      <LegalSection title="Cancel anytime">
        <p>
          You can cancel Cookd Pro whenever you like from the{" "}
          <strong>Billing</strong> page in your account. There are no
          cancellation fees and no lock-in contract.
        </p>
        <ul>
          <li>
            When you cancel, you keep Pro access until the end of your current
            billing period — you won&rsquo;t lose features you&rsquo;ve already
            paid for.
          </li>
          <li>
            After that period ends, your account moves to the Free plan. Your
            data stays intact; only Pro-only features become unavailable.
          </li>
          <li>
            Changed your mind? You can resume your subscription before it expires
            to stay on Pro without interruption.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What happens to your data">
        <p>
          Cancelling never deletes your wins or documents. On the Free plan you
          keep full access to your record; the difference is in Pro-only
          capabilities (such as unlimited AI generations, premium PDF and
          formatted exports, and custom promotion rubrics). See{" "}
          <LegalLink href="/pricing">Pricing</LegalLink> for the full breakdown.
        </p>
      </LegalSection>

      <LegalSection title="Refunds">
        <p>
          If Cookd Pro isn&rsquo;t right for you, we offer a refund within{" "}
          <strong>14 days</strong> of your initial purchase. To request one,
          email <a href="mailto:support@eastbase.studio">support@eastbase.studio</a> from
          the address on your account and we&rsquo;ll take care of it.
        </p>
        <ul>
          <li>
            Refunds are issued through our payment processor, Lemon Squeezy, back
            to your original payment method.
          </li>
          <li>
            Renewal charges (after the first period) are generally
            non-refundable, but reach out — if something went wrong, we&rsquo;ll
            make it right.
          </li>
          <li>
            We may decline refunds in cases of clear abuse of the product or this
            policy.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Payment processor">
        <p>
          Payments and subscriptions are handled by{" "}
          <strong>Lemon Squeezy</strong>, who acts as the merchant of record for
          Cookd. Your invoices, payment method, and billing history are also
          available through their customer portal, which you can reach from the
          Billing page.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          Anything unclear about billing? Email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a> — a real
          person will reply. See also our{" "}
          <LegalLink href="/terms">Terms of Service</LegalLink>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
