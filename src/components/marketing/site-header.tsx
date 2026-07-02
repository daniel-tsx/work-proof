import Link from "next/link";

import { Logo } from "@/components/brand";
import { ThemeToggle } from "@/components/app/theme-toggle";
import { Button } from "@/components/ui/button";

const NAV = [
  { label: "How it works", href: "/#how" },
  { label: "Why it matters", href: "/#why" },
  { label: "Pricing", href: "/pricing" },
  { label: "Example", href: "/example" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Logo href="/" animated />

        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-brass transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          {/* Hidden on the narrowest screens so the header never overflows;
              the primary CTA and the footer still route to sign-in. */}
          <Button
            variant="ghost"
            className="hidden sm:inline-flex"
            render={<Link href="/login" />}
          >
            Sign in
          </Button>
          <Button render={<Link href="/signup" />}>Start your record</Button>
        </div>
      </div>
      {/* engraved brass seam */}
      <span className="absolute inset-x-0 bottom-0 rule-brass" aria-hidden />
    </header>
  );
}
