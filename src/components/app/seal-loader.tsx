import { Seal } from "@/components/brand";
import { cn } from "@/lib/utils";

/**
 * The branded full-page loader for moments with no content shape to mimic
 * (auth, route-group handoffs). The ledger seal draws itself in, then keeps a
 * slow brass glint and a gentle breathe while a hairline sweeps below and a
 * ledger caption reads out. Pure CSS — safe in server `loading.tsx`.
 * Reduced-motion stills it to the finished mark.
 */
export function SealLoader({
  label = "Retrieving your record",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center",
        className
      )}
    >
      <Seal animated idle className="size-16" title="Cookd" />
      <div className="flex flex-col items-center gap-3">
        <span className="wp-sweep h-px w-32 rounded-full bg-border" aria-hidden />
        <p className="ledger-label">{label}</p>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
