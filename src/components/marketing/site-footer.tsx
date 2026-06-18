import Link from "next/link";
import { Lock } from "lucide-react";

import { Logo } from "@/components/brand";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how" },
      { label: "Why it matters", href: "/#why" },
      { label: "Example brag doc", href: "/example" },
    ],
  },
  {
    title: "Get started",
    links: [
      { label: "Start tracking wins", href: "/signup" },
      { label: "Sign in", href: "/login" },
    ],
  },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-px overflow-hidden border-t border-border/60 bg-secondary/30">
      <span className="wp-grain" aria-hidden />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="flex flex-col gap-4">
            <Logo href="/" />
            <p className="max-w-xs font-display text-lg leading-snug text-pretty">
              Your work, beautifully kept.
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Lock className="size-3.5" />
              Private by default. Your wins are yours.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <p className="ledger-label">{col.title}</p>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <hr className="rule-brass my-9" />

        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="ledger-label">© {year} · WorkProof</p>
          <p className="ledger-label">A private record of your impact</p>
        </div>
      </div>
    </footer>
  );
}
