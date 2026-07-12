import type { Metadata } from "next";

import {
  LegalLayout,
  LegalLink,
  LegalSection,
} from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Cookd collects, how it's used, who processes it, and the controls you have — including how to export and delete your data.",
  alternates: { canonical: "/privacy" },
};

// Operator/controller is "Eastbase Studio" (no separate registered entity
// claimed). TODO (founder/legal): if you target the EU/UK, confirm whether a
// named data-controller entity, an EU/UK representative, or a cookie-consent
// banner is required before launch (analytics are first-party-proxied and
// conservative today — see "Cookies & analytics").

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="July 12, 2026"
      intro="Cookd holds a record of your work — so privacy isn't a footnote, it's the point. This explains what we collect, why, who helps us run the service, and the control you keep over your data."
    >
      <LegalSection title="Who we are">
        <p>
          <strong>Eastbase Studio</strong> operates Cookd and is the controller
          responsible for the personal data described in this policy. You can
          reach us about privacy any time at{" "}
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>.
        </p>
      </LegalSection>

      <LegalSection title="The short version">
        <ul>
          <li>
            Your content is <strong>private to your account</strong>. Cookd is
            single-user — there&rsquo;s no team sharing.
          </li>
          <li>
            We don&rsquo;t sell your data and we don&rsquo;t use it for
            advertising.
          </li>
          <li>
            AI features use the <strong>OpenAI API</strong> by default, with
            model-response storage disabled. OpenAI states that API data is not
            used to train its models by default.
          </li>
          <li>
            You can export the documents you generate and ask us to delete your
            account at any time.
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
            <strong>Your content</strong> — the wins, goals, learning, projects,
            review cycles, rubrics, notes, and documents you create.
          </li>
          <li>
            <strong>Billing data</strong> — if you subscribe, our payment
            processor handles your card details; we store only your subscription
            status, plan, renewal dates, and the card brand and last four digits.
            We never see or store full card numbers.
          </li>
          <li>
            <strong>Technical &amp; usage data</strong> — basic logs, device and
            browser information, and (where analytics are enabled) product-usage
            events tied to your account, to help us understand and improve the
            product.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="How we use it">
        <ul>
          <li>To provide the core product — storing and organizing your work.</li>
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
          We don&rsquo;t sell your personal data or use it for advertising, and
          your content isn&rsquo;t used to train AI models by our primary API
          provider by default (see{" "}
          <strong>AI processing</strong>, below).
        </p>
      </LegalSection>

      <LegalSection title="AI processing">
        {/* TODO (founder/legal): re-confirm the production provider account's
            data-control settings and this wording before public launch. */}
        <p>
          When you use an AI feature — capturing or strengthening your work,
          analyzing goals or promotion readiness, or generating a document — the
          content needed for that request is sent to the <strong>OpenAI
          API</strong> by default. Cookd sends each request with response storage
          disabled. OpenAI states that API data is not used to train its models
          by default, though limited data may be retained for abuse monitoring
          under OpenAI&rsquo;s API data controls. Google Gemini is retained as an
          operator-controlled rollback provider and may process the same
          request data if that rollback is active. Provider terms and controls
          may change. Cookd grounds output in your own data, but you should
          always review it.
        </p>
        <p>
          AI is optional. Where no provider is configured, Cookd uses a built-in
          deterministic fallback and nothing is sent out for AI processing.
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
            <strong>OpenAI</strong> — the primary API provider for AI-assisted
            features.
          </li>
          <li>
            <strong>Google</strong> — an optional Gemini rollback provider for AI
            features, and Google Sign-In if you choose it.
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
          product analytics are enabled, we capture usage events tied to your
          account to understand how features are used and where they fall short.
          Our posture is deliberately conservative:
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
        <p>
          You can block non-essential cookies in your browser without breaking
          core functionality.
        </p>
      </LegalSection>

      <LegalSection title="Your rights and controls">
        <ul>
          <li>
            <strong>Access &amp; export</strong> — view your data in the app,
            export the documents you generate, and request a copy of your account
            data by email.
          </li>
          <li>
            <strong>Correction</strong> — edit or update your content and account
            details whenever you like.
          </li>
          <li>
            <strong>Deletion</strong> — you can delete individual records
            yourself in the app at any time; to delete your whole account and
            personal data, email us and we&rsquo;ll action it within the windows
            in <strong>Data retention</strong>, below.
          </li>
          <li>
            Depending on where you live, you may have additional rights under
            laws like the GDPR or CCPA. Email us to exercise them.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Data retention">
        {/* TODO (founder): confirm these windows match your providers' actual
            settings (Neon backup retention on your plan; Sentry/Vercel log
            retention; the legal retention period in your jurisdiction). */}
        <ul>
          <li>
            <strong>While active</strong> — we keep your data for as long as your
            account is open.
          </li>
          <li>
            <strong>Account deletion</strong> — when you ask us to delete your
            account, we remove or anonymize your personal data from our live
            systems within <strong>30 days</strong>.
          </li>
          <li>
            <strong>Backups</strong> — encrypted backups are rotated on a rolling
            basis, and any residual copies of deleted data are purged within{" "}
            <strong>90 days</strong>.
          </li>
          <li>
            <strong>Operational logs</strong> — server and security logs (for
            example, error and request logs) are retained for a limited period,
            typically <strong>up to 30 days</strong>.
          </li>
          <li>
            <strong>Billing &amp; legal exception</strong> — invoices and
            transaction records are kept for as long as the law requires
            (commonly <strong>up to 7 years</strong> for tax and accounting),
            even after account deletion.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          Passwords are stored hashed, traffic is encrypted in transit,
          sensitive actions are rate-limited, and access to your content is
          scoped to your account. No system is perfectly secure, but we take
          reasonable, layered measures to protect your data. Please also help us
          keep it safe — don&rsquo;t store other people&rsquo;s confidential
          information in Cookd (see the{" "}
          <LegalLink href="/terms">Terms of Service</LegalLink>).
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
          <a href="mailto:support@eastbase.studio">support@eastbase.studio</a>.
          See also our <LegalLink href="/terms">Terms of Service</LegalLink>.
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
