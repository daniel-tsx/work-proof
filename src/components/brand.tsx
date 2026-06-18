import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * WorkProof wordmark. `href` makes it a link; omit for a plain mark.
 */
export function Logo({
  href = "/",
  className,
  showText = true,
}: {
  href?: string | null;
  className?: string;
  showText?: boolean;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ShieldCheck className="size-5" />
      </span>
      {showText && (
        <span className="text-lg font-semibold tracking-tight">WorkProof</span>
      )}
    </span>
  );

  if (!href) return inner;

  return (
    <Link href={href} className="inline-flex">
      {inner}
    </Link>
  );
}
