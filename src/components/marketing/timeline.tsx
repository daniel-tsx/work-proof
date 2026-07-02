import { cn } from "@/lib/utils";

/**
 * The year spine — the signature structural element of the "A Year, Kept"
 * marketing system. A hairline rail with an evergreen progress line that draws
 * with scroll where `animation-timeline: scroll()` is supported (see
 * `.wp-spine-progress` in globals.css) and renders as a full evergreen thread
 * everywhere else. Position it with `className` inside a `relative` container.
 */
export function Spine({ className }: { className?: string }) {
  return (
    <div className={cn("absolute w-px bg-border", className)} aria-hidden>
      <div className="wp-spine-progress absolute inset-0 bg-primary/60" />
    </div>
  );
}

/**
 * A month stop on the year spine — a brass-ringed dot plus a mono label.
 * `align="center"` floats the label beside a centered spine on desktop.
 */
export function MonthMarker({
  month,
  align = "left",
  className,
}: {
  month: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center gap-3",
        align === "center" && "lg:justify-center",
        className,
      )}
    >
      <span
        className="relative z-10 size-3 rounded-full border-2 border-brass bg-background"
        aria-hidden
      />
      <span
        className={cn(
          "ledger-label",
          align === "center" && "lg:absolute lg:left-[calc(50%+1.25rem)]",
        )}
      >
        {month}
      </span>
    </div>
  );
}
