import { cn } from "@/lib/utils";

/**
 * The branded full-page loader for moments with no content shape to mimic
 * (auth, route-group handoffs). The seal's notched "engine-turned" ring rotates
 * while the monogram holds steady, with a brass hairline sweep and a ledger
 * caption. Pure CSS — safe in server `loading.tsx`. Reduced-motion stills it.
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
      <svg viewBox="0 0 48 48" fill="none" aria-hidden className="size-16">
        <circle cx="24" cy="24" r="22.25" className="stroke-brass" strokeWidth="1.25" />
        <circle
          cx="24"
          cy="24"
          r="19"
          className="wp-engine stroke-brass"
          strokeWidth="2.5"
          strokeDasharray="0.6 2.9"
          opacity="0.75"
        />
        <circle cx="24" cy="24" r="15.5" className="stroke-foreground/25" strokeWidth="1" />
        <path d="M24 7.4 L25.9 10.6 L24 13.8 L22.1 10.6 Z" className="fill-brass" />
        <path
          d="M29 18.4 A 7.9 7.9 0 1 0 29 30.4"
          className="stroke-primary"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="flex flex-col items-center gap-3">
        <span className="wp-sweep h-px w-32 rounded-full bg-border" aria-hidden />
        <p className="ledger-label">{label}</p>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
