import Link from "next/link";

/**
 * Shared chrome for the public legal/policy pages (Terms, Privacy, Refund) so
 * they read as one set: ledger eyebrow, serif title, "last updated" stamp, a
 * brass hairline, then typeset long-form sections. Matches the editorial-archive
 * signature used across the marketing site.
 */
export function LegalLayout({
  eyebrow = "Legal",
  title,
  updated,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  /** Human-readable last-updated date, e.g. "June 25, 2026". */
  updated: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:py-20 lg:px-8">
      <header className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="h-px w-6 bg-brass" aria-hidden />
          <span className="ledger-label">
            {eyebrow} · Updated {updated}
          </span>
        </div>
        <h1 className="font-display text-4xl font-medium tracking-tight text-balance text-letterpress sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground text-pretty">
          {intro}
        </p>
        <hr className="rule-brass mt-2 w-24" />
      </header>

      <div className="mt-12 flex flex-col gap-10">{children}</div>

      <p className="mt-14 border-t border-border/60 pt-6 text-sm text-muted-foreground">
        Questions about this policy? Email{" "}
        <a
          href="mailto:support@eastbase.studio"
          className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          support@eastbase.studio
        </a>
        .
      </p>
    </div>
  );
}

/**
 * A titled long-form section. The body wrapper styles its descendant
 * paragraphs, lists, links, and emphasis so each page body stays clean markup.
 */
export function LegalSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display text-2xl font-medium tracking-tight">
        {title}
      </h2>
      <div className="mt-4 flex flex-col gap-3.5 leading-relaxed text-muted-foreground text-pretty [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-primary [&_ol]:flex [&_ol]:list-decimal [&_ol]:flex-col [&_ol]:gap-2 [&_ol]:pl-5 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

/** Internal cross-link styled for legal-page body copy. */
export function LegalLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-foreground underline underline-offset-4 transition-colors hover:text-primary"
    >
      {children}
    </Link>
  );
}
