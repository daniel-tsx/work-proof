import type { Metadata } from "next";

import {
  LegalLayout,
  LegalLink,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of Cookd — accounts, acceptable use, plans, and the usual legal basics.",
  alternates: { canonical: "/terms" },
};

// Operator/brand is "Eastbase Studio" — no separate registered company is
// claimed, so do NOT add an Inc/LLC/Ltd suffix unless one is confirmed.
// TODO (founder/legal): once a registered entity and home jurisdiction exist,
// set the specific governing-law jurisdiction in the "Governing law" section.

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="July 12, 2026"
      intro="These terms govern your use of Cookd. By creating an account or using the product, you agree to them. They're written to be readable — please read them."
    >
      <LegalSection title="1. Who we are">
        <p>
          Cookd is operated by <strong>Eastbase Studio</strong>
          {" "}
          (&ldquo;Eastbase Studio&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;,
          &ldquo;our&rdquo;), an independent product studio and the provider of
          the Cookd service. Cookd is a private tool for capturing your work —
          your wins, goals, and learning — and turning it into documents like
          performance-review drafts, promotion cases, and resume bullets.
        </p>
      </LegalSection>

      <LegalSection title="2. Your account">
        <ul>
          <li>
            You need an account to use Cookd. You&rsquo;re responsible for
            keeping your login credentials secure and for activity under your
            account.
          </li>
          <li>
            You must be at least 16 years old, and old enough to form a binding
            contract where you live.
          </li>
          <li>
            Provide accurate information when you sign up, and keep it current.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Your content is yours">
        <p>
          Everything you capture in Cookd — your wins, goals, learning, notes,
          and the documents you generate — belongs to you. We don&rsquo;t claim
          ownership of it. We only process it to provide the product to you, as
          described in our{" "}
          <LegalLink href="/privacy">Privacy Policy</LegalLink>. Cookd is{" "}
          <strong>single-user by design</strong>: there is no team sharing, and
          your content is private to your account.
        </p>
      </LegalSection>

      <LegalSection title="4. AI-assisted features">
        <p>
          Some features use AI to help you capture and strengthen your work,
          analyze goals and promotion readiness, and generate documents. When
          you use them, the relevant text you&rsquo;ve captured is sent to our
          configured AI provider — OpenAI by default, or Google Gemini when the
          rollback configuration is active — to generate a response. A few
          things to know:
        </p>
        <ul>
          <li>
            Cookd is <strong>designed to ground AI output in the content you
            provide</strong> rather than to fabricate details. Even so, AI output
            can be incomplete or incorrect — always review it before you rely on
            it or share it. You are responsible for the final content.
          </li>
          <li>
            AI features are optional. Where no AI provider is configured, Cookd
            falls back to deterministic generation and the product remains
            usable.
          </li>
          <li>
            Don&rsquo;t present AI-assisted text as something it isn&rsquo;t in a
            way that misleads others.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>
            Use Cookd for anything unlawful, or to store or process content you
            don&rsquo;t have the right to store or process.
          </li>
          <li>
            <strong>
              Upload confidential or sensitive information that isn&rsquo;t yours
              to share.
            </strong>{" "}
            Cookd is for recording <em>your own</em> work and accomplishments —
            so please keep out employer confidential information, trade secrets,
            passwords or credentials, private customer or other third-party
            personal data, proprietary source code, and regulated data (such as
            health, financial, or government-classified information). When in
            doubt, paraphrase the outcome rather than pasting the source
            material.
          </li>
          <li>
            Attempt to access other users&rsquo; data, probe or disrupt the
            service, or bypass security or rate limits.
          </li>
          <li>
            Resell, scrape, or build a competing service from the product.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Plans, billing, and cancellation">
        <p>
          Cookd offers a Free plan and a paid Pro plan.{" "}
          <strong>Lemon Squeezy is the merchant of record</strong> for all Cookd
          purchases and handles payment and checkout, so your purchase is also
          subject to the Lemon Squeezy buyer terms shown at checkout. Pro plans
          renew automatically (monthly or annually) until you cancel; you can
          cancel anytime and keep Pro access until the end of your current
          billing period. See our{" "}
          <LegalLink href="/refund-policy">
            Refund &amp; Cancellation Policy
          </LegalLink>{" "}
          for refunds, auto-renewal, and processing times, and{" "}
          <LegalLink href="/pricing">Pricing</LegalLink> for what each plan
          includes.
        </p>
      </LegalSection>

      <LegalSection title="7. Service availability and changes">
        <p>
          Cookd is offered on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis. It&rsquo;s an early-stage product in active
          development — we may add, change, or remove features, and we may have
          downtime for maintenance or reasons outside our control. We&rsquo;ll
          give reasonable notice of material changes where we can.
        </p>
      </LegalSection>

      <LegalSection title="8. Disclaimers and liability">
        <p>
          Cookd helps you organize and present your own work. It does{" "}
          <strong>not</strong> guarantee any particular outcome — a review
          rating, a promotion, a raise, or a job. To the maximum extent
          permitted by law, Cookd and Eastbase Studio are not liable for
          indirect, incidental, or consequential damages, and our total
          liability is limited to the amount you paid us in the 12 months before
          the claim.
        </p>
      </LegalSection>

      <LegalSection title="9. Termination">
        <p>
          You can stop using Cookd at any time. To delete your account and
          personal data, email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>{" "}
          and we&rsquo;ll take care of it — the{" "}
          <LegalLink href="/privacy">Privacy Policy</LegalLink> explains what
          happens to your data and our retention windows. Before deleting, you
          can export the documents you&rsquo;ve generated. We may suspend or
          terminate access if you breach these terms or use the product in a way
          that risks harm to others or to the service.
        </p>
      </LegalSection>

      <LegalSection title="10. Governing law and changes to these terms">
        <p>
          These terms are governed by the laws applicable at Eastbase
          Studio&rsquo;s principal place of business, without regard to
          conflict-of-laws rules, and any disputes will be handled by the courts
          with jurisdiction there. We may update these terms as the product
          evolves; when we do, we&rsquo;ll change the &ldquo;Updated&rdquo; date
          above and, for material changes, give notice in-app or by email.
          Continuing to use Cookd after a change means you accept the updated
          terms.
        </p>
      </LegalSection>

      <LegalSection title="11. Contact">
        <p>
          Questions about these terms? Email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
