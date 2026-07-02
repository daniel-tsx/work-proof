import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Small fixed chip identifying a page as a design prototype, with a route back
 * to the direction index. Kept deliberately quiet so it never competes with
 * the prototype's own CTAs.
 */
export function ProtoTag({ index, name }: { index: string; name: string }) {
  return (
    <Link
      href="/design-directions"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 px-3 py-1.5 shadow-archive backdrop-blur transition-colors hover:border-brass/50"
    >
      <ArrowLeft className="size-3 text-muted-foreground" aria-hidden />
      <span className="ledger-label">
        Prototype {index} · {name}
      </span>
    </Link>
  );
}
