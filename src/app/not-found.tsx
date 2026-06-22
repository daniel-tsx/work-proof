import Link from "next/link";

import { ArchiveState } from "@/components/app/archive-state";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";

// Root 404 — unmatched URLs and `notFound()` calls land here, rendered inside
// the root layout (fonts + theme present) but without app chrome.
export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col">
      <span className="wp-grain" aria-hidden />
      <header className="relative p-6">
        <Logo href="/" />
      </header>
      <ArchiveState
        className="flex-1"
        stamp="Not on file"
        eyebrow="Error · 404"
        title={
          <>
            This page isn&rsquo;t
            <br className="hidden sm:block" /> in your archive
          </>
        }
        description="We couldn't find that record. It may have been moved, or the link mis-typed."
      >
        <Button render={<Link href="/dashboard" />}>Back to dashboard</Button>
        <Button variant="outline" render={<Link href="/" />}>
          Go home
        </Button>
      </ArchiveState>
    </div>
  );
}
