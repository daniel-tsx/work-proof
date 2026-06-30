import type { Metadata } from "next";

import {
  LegalLayout,
  LegalLink,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "How Cookd Pro billing works — auto-renewal, cancelling, refunds for monthly and annual plans, and processing times.",
  alternates: { canonical: "/refund-policy" },
};

// TODO (founder/legal): confirm the 14-day window, the annual handling, and the
// 5–10 business-day processing estimate match your Lemon Squeezy store settings.

export default function RefundPolicyPage() {
  return (
    <LegalLayout
      title="Refund & Cancellation Policy"
      updated="June 30, 2026"
      intro="Cookd Pro is a simple, no-lock-in subscription. Here's exactly how billing renews, what happens when you cancel, and how refunds work."
    >
      <LegalSection title="Cancel anytime">
        <p>
          Cookd Pro is billed in advance and <strong>renews automatically</strong>{" "}
          — monthly plans renew each month, annual plans each year — until you
          cancel. You can cancel anytime from the <strong>Billing</strong> page
          in your account. There are no cancellation fees and no lock-in.
        </p>
        <ul>
          <li>
            Cancelling stops the next renewal. You keep Pro access until the end
            of the period you&rsquo;ve already paid for.
          </li>
          <li>
            After that period ends, your account moves to the Free plan. Your
            data stays intact; only Pro-only features become unavailable.
          </li>
          <li>
            Changed your mind before it expires? You can resume your subscription
            to stay on Pro without interruption.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What happens to your data">
        <p>
          Cancelling never deletes your wins, goals, learning, or documents. On
          the Free plan you keep full access to your record; the difference is in
          Pro-only capabilities (such as unlimited AI, premium PDF and formatted
          exports, and custom rubrics). See{" "}
          <LegalLink href="/pricing">Pricing</LegalLink> for the full breakdown.
        </p>
      </LegalSection>

      <LegalSection title="Refunds">
        <p>
          If Cookd Pro isn&rsquo;t right for you, we offer a{" "}
          <strong>14-day refund on your first purchase</strong> — and this
          applies to <strong>both monthly and annual</strong> subscriptions. To
          request one, email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>{" "}
          from the address on your account within 14 days of that purchase.
        </p>
        <ul>
          <li>
            <strong>Annual plans:</strong> the 14-day window applies to the
            initial annual purchase. After 14 days the annual term is
            non-refundable, but you keep Pro for the full year and can turn off
            auto-renewal anytime.
          </li>
          <li>
            <strong>Renewal charges:</strong> any monthly or annual renewal after
            the first purchase is generally non-refundable — cancel before the
            renewal date to avoid the next charge. If a renewal genuinely caught
            you by surprise, contact us and we&rsquo;ll try to make it right.
          </li>
          <li>
            <strong>Processing time:</strong> approved refunds go back to your
            original payment method through Lemon Squeezy and typically appear
            within <strong>5–10 business days</strong>, depending on your bank.
          </li>
          <li>
            We may decline refunds in cases of clear abuse of the product or this
            policy.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Payment processor">
        <p>
          <strong>Lemon Squeezy</strong> is the{" "}
          <strong>merchant of record</strong> for all Cookd purchases — they
          process payments, handle checkout and taxes, and issue invoices. Your
          purchase is therefore also subject to the{" "}
          <strong>Lemon Squeezy buyer terms shown at checkout</strong>. Your
          invoices, payment method, and billing history live in their customer
          portal, which you can reach from the Billing page.
        </p>
      </LegalSection>

      <LegalSection title="Questions">
        <p>
          Anything unclear about billing? Email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a> —
          a real person will reply. See also our{" "}
          <LegalLink href="/terms">Terms of Service</LegalLink>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
