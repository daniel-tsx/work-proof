import Link from "next/link";

import { Logo, Seal } from "@/components/brand";

// Auth forms — useful to users, not to search engines.
export const metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand panel — a premium "members' card" */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <span className="wp-grain" aria-hidden />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-28 -bottom-28 opacity-[0.07]"
        >
          <Seal tone="onPrimary" className="size-[30rem]" />
        </div>

        <Link href="/" className="relative inline-flex w-fit items-center gap-2.5">
          <Seal tone="onPrimary" className="size-8" />
          <span className="font-display text-[1.3rem] leading-none font-medium tracking-tight">
            Cookd
          </span>
        </Link>

        <div className="relative max-w-md">
          <p className="ledger-label text-primary-foreground/75!">Why it exists</p>
          <p className="mt-5 font-display text-[1.7rem] leading-snug font-medium tracking-tight text-balance">
            &ldquo;A light record, kept honestly, beats a perfect one abandoned
            in February.&rdquo;
          </p>
          <hr className="rule-brass my-6 w-20" />
          <p className="text-sm leading-relaxed text-primary-foreground/70 text-pretty">
            Cookd keeps a private record of your working year — a win when it
            happens, weekly or whenever — so review season finds you ready, not
            reconstructing.
          </p>

          {/* A kept year in miniature — the landing's spine motif, on evergreen. */}
          <div className="relative mt-8" aria-hidden>
            <span className="absolute top-1.5 bottom-1.5 left-[4.5px] w-px bg-primary-foreground/25" />
            <ul className="flex flex-col gap-3.5">
              {[
                ["February", "a fix you'd have forgotten"],
                ["July", "a goal, already half-proven"],
                ["December", "the case, ready before you are"],
              ].map(([month, note]) => (
                <li key={month} className="relative flex items-baseline gap-3 pl-0">
                  <span className="relative z-10 size-2.5 shrink-0 self-center rounded-full border-2 border-brass bg-primary" />
                  <span className="font-mono text-[0.6875rem] tracking-[0.16em] uppercase text-primary-foreground/75">
                    {month}
                  </span>
                  <span className="text-sm text-primary-foreground/60">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="relative ledger-label text-primary-foreground/70!">
          Private by default · Your wins are yours
        </p>
      </div>

      {/* Form panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-10">
        <span className="wp-grain" aria-hidden />
        <div className="relative w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo href="/" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
