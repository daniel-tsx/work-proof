import Link from "next/link";

import { Logo } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <Logo href="/" />
        <p className="text-sm text-muted-foreground">
          Private career memory. Your wins are yours.
        </p>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link href="/example" className="hover:text-foreground">
            Example brag doc
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
