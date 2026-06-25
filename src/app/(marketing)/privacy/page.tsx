import type { Metadata } from "next";

import {
  LegalLayout,
  LegalLink,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Cookd collects, how it's used, who processes it, and the controls you have — including exporting and deleting your data.",
  alternates: { canonical: "/privacy" },
};

// TODO (founder/legal review): confirm the operating legal entity and its
// address, and whether a GDPR/UK data controller and an EU/UK representative
// are needed. If you target the EU/UK, also decide whether a cookie-consent
// banner is required (today analytics are first-party-proxied and conservative;
// see "Cookies & analytics" below).

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="June 25, 2026"
      intro="Cookd holds a record of your work — so privacy isn't a footnote, it's the point. This explains what we collect, why, who helps us run the service, and the control you keep over your data."
    >
      <LegalSection title="The short version">
        <ul>
          <li>
            Your wins and documents are <strong>private to your account</strong>
            . Cookd is single-user — there&rsquo;s no team sharing.
          </li>
          <li>
            We never sell your data, and we don&rsquo;t use your content to train
            AI models.
          </li>
          <li>
            AI features send only your own captured text to our AI provider to
            generate a response — nothing more.
          </li>
          <li>
            You can export everything and delete your account at any time.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="What we collect">
        <p>We keep this to what the product needs to work:</p>
        <ul>
          <li>
            <strong>Account data</strong> — your name, email, and a securely
            hashed password (or, if you sign in with Google, your Google account
            email and identifier).
          </li>
          <li>
            <strong>Your content</strong> — the wins, projects, review cycles,
            rubrics, notes, and documents you create.
          </li>
          <li>
            <strong>Billing data</strong> — if you subscribe, our payment
            processor handles your card details; we store only your subscription
            status, plan, renewal dates, and the card brand and last four digits.
            We never see or store full card numbers.
          </li>
          <li>
            <strong>Technical &amp; usage data</strong> — basic logs, device and
            browser information, and (where analytics are enabled) anonymized or
            pseudonymous product-usage events to help us understand and improve
            the product.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="How we use it">
        <ul>
          <li>To provide the core product — storing and organizing your wins.</li>
          <li>
            To generate AI-assisted drafts, coaching, readiness analysis, and
            documents from <em>your own</em> content.
          </li>
          <li>To process subscriptions and send essential account email.</li>
          <li>
            To keep the service secure and reliable (rate limiting, abuse
            prevention, error monitoring).
          </li>
          <li>To understand usage and improve the product.</li>
        </ul>
        <p>
          We don&rsquo;t sell your personal data, and we don&rsquo;t use your
          content to train any AI model.
        </p>
      </LegalSection>

      <LegalSection title="AI processing">
        <p>
          When you use an AI feature (Quick Capture, Strengthen a win, Promotion
          prep, or brag-doc generation), the relevant text you&rsquo;ve captured
          is sent to our AI provider, <strong>Google</strong> (via the Gemini
          API), to generate a response. Only the content needed for that request
          is sent, output is grounded only in your own data, and your content
          isn&rsquo;t used to train models. AI is optional — where no provider is
          configured, Cookd uses a built-in deterministic fallback and no data
          leaves for AI processing.
        </p>
      </LegalSection>

      <LegalSection title="Service providers (subprocessors)">
        <p>
          We rely on a small set of trusted providers to run Cookd. Depending on
          configuration, these may include:
        </p>
        <ul>
          <li>
            <strong>Vercel</strong> — application hosting and traffic/performance
            analytics.
          </li>
          <li>
            <strong>Neon</strong> — managed PostgreSQL database where your
            content is stored.
          </li>
          <li>
            <strong>Google</strong> — Gemini API for AI features, and Google
            Sign-In if you choose it.
          </li>
          <li>
            <strong>Resend</strong> — transactional email (verification,
            password reset, reminders).
          </li>
          <li>
            <strong>Lemon Squeezy</strong> — payments and subscription
            management, as merchant of record.
          </li>
          <li>
            <strong>PostHog</strong> and <strong>Sentry</strong> — product
            analytics and error monitoring, where enabled.
          </li>
          <li>
            <strong>Upstash</strong> — rate limiting and caching, where enabled.
          </li>
        </ul>
        <p>
          Each provider only receives the data needed for its function, and we
          choose providers with appropriate security practices.
        </p>
      </LegalSection>

      <LegalSection title="Cookies &amp; analytics">
        <p>
          Cookd uses a small number of essential cookies to keep you signed in
          and to secure forms — these are required for the product to work. Where
          product analytics are enabled, we capture pseudonymous usage events to
          understand how features are used and where they fall short. Our posture
          is deliberately conservative:
        </p>
        <ul>
          <li>No session-recording or screen-replay tools.</li>
          <li>
            Analytics are reverse-proxied through our own domain rather than
            loading third-party tracking scripts directly.
          </li>
          <li>
            We identify analytics events only by your account id and email, and
            we don&rsquo;t use this data for advertising.
          </li>
        </ul>
        {/* TODO (founder/legal review): if you target the EU/UK, evaluate
            whether a cookie-consent banner is legally required before launch. */}
        <p>
          You can block non-essential cookies in your browser without breaking
          core functionality.
        </p>
      </LegalSection>

      <LegalSection title="Your rights and controls">
        <ul>
          <li>
            <strong>Access &amp; export</strong> — you can view your data in the
            app and export your wins and documents at any time.
          </li>
          <li>
            <strong>Correction</strong> — edit or update your content and account
            details whenever you like.
          </li>
          <li>
            <strong>Deletion</strong> — delete individual records, or delete your
            account to remove your data. Some records may be retained briefly
            where required for legal, security, or accounting reasons.
          </li>
          <li>
            Depending on where you live, you may have additional rights under
            laws like the GDPR or CCPA. Email us to exercise them.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Data retention">
        <p>
          We keep your data for as long as your account is active. When you
          delete your account, we delete or anonymize your personal data within a
          reasonable period, except where we&rsquo;re required to retain certain
          records (for example, billing records for tax and accounting).
        </p>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          Passwords are stored hashed, traffic is encrypted in transit,
          sensitive actions are rate-limited, and access to your content is
          scoped to your account. No system is perfectly secure, but we take
          reasonable, layered measures to protect your data.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          We&rsquo;ll update this policy as the product evolves. When we do,
          we&rsquo;ll change the &ldquo;Updated&rdquo; date above and, for
          material changes, give notice in-app or by email.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions, or want to exercise a privacy right? Email{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>. See also
          our <LegalLink href="/terms">Terms of Service</LegalLink>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
