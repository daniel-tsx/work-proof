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

// TODO (founder/legal review): confirm the operating legal entity, its
// jurisdiction, and the governing law before launch. Placeholders are marked
// [ENTITY] and [JURISDICTION] below.

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="June 25, 2026"
      intro="These terms govern your use of Cookd. By creating an account or using the product, you agree to them. Please read them — they're written to be readable."
    >
      <LegalSection title="1. Who we are">
        <p>
          Cookd (&ldquo;Cookd&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a
          product operated by Eastbase Studio
          {" [ENTITY — confirm legal name]"}. Cookd is a private tool for
          capturing your work accomplishments and turning them into documents
          like performance-review drafts, promotion cases, and resume bullets.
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
          Everything you capture in Cookd — your wins, notes, projects, and the
          documents you generate — belongs to you. We don&rsquo;t claim
          ownership of it. We only process it to provide the product to you, as
          described in our{" "}
          <LegalLink href="/privacy">Privacy Policy</LegalLink>. Cookd is{" "}
          <strong>single-user by design</strong>: there is no team sharing, and
          your content is private to your account.
        </p>
      </LegalSection>

      <LegalSection title="4. AI-assisted features">
        <p>
          Some features use AI to draft and strengthen your wins, analyze
          promotion readiness, and generate documents. When you use these
          features, the relevant text you&rsquo;ve captured is sent to our AI
          provider (Google, via the Gemini API) to generate a response.
          Importantly:
        </p>
        <ul>
          <li>
            AI output is grounded only in the content you provide. It sharpens
            wording and flags gaps; it does not invent metrics, names, or
            outcomes.
          </li>
          <li>
            AI output is generated text and may contain errors. You are
            responsible for reviewing anything you rely on or share — treat
            drafts as a starting point, not final copy.
          </li>
          <li>
            AI features are optional. Where no AI provider is configured, Cookd
            falls back to deterministic generation and the product remains
            usable.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="5. Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>
            Use Cookd for anything unlawful, or to store content you don&rsquo;t
            have the right to store.
          </li>
          <li>
            Attempt to access other users&rsquo; data, probe or disrupt the
            service, or bypass security or rate limits.
          </li>
          <li>
            Resell, scrape, or build a competing service from the product, or
            misrepresent AI-generated text as something it isn&rsquo;t in a way
            that deceives others.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Plans, billing, and cancellation">
        <p>
          Cookd offers a Free plan and a paid Pro plan. Payments are handled by
          our payment processor, Lemon Squeezy, who acts as the merchant of
          record. By subscribing you also agree to their terms at checkout. You
          can cancel anytime and keep Pro access until the end of your current
          billing period. See our{" "}
          <LegalLink href="/refund-policy">
            Refund &amp; Cancellation Policy
          </LegalLink>{" "}
          for the details, and{" "}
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
          You can stop using Cookd and delete your account at any time. We may
          suspend or terminate access if you breach these terms or use the
          product in a way that risks harm to others or to the service. You can
          export your data before deleting your account — see the{" "}
          <LegalLink href="/privacy">Privacy Policy</LegalLink>.
        </p>
      </LegalSection>

      <LegalSection title="10. Governing law and changes to these terms">
        <p>
          These terms are governed by the laws of{" "}
          {"[JURISDICTION — confirm before launch]"}. We may update these terms
          as the product evolves; when we do, we&rsquo;ll change the
          &ldquo;Updated&rdquo; date above and, for material changes, give notice
          in-app or by email. Continuing to use Cookd after a change means you
          accept the updated terms.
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
