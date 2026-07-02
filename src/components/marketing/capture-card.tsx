import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * The paste→kept artifact: a messy mono fragment on top, the structured entry
 * Cookd keeps below. The core product moment of the "A Year, Kept" system —
 * twenty seconds of input, a permanent piece of career evidence out.
 */
export function CaptureCard({
  paste,
  kept,
  register,
  className,
}: {
  /** The raw fragment as pasted — a Slack line, PR note, or scribble. */
  paste: string;
  /** The structured entry title Cookd keeps after review. */
  kept: string;
  /** Mono footnote — register and cadence, e.g. "Win · Technical · kept in ~20s". */
  register: string;
  className?: string;
}) {
  return (
    <div className={cn("border border-border bg-card shadow-archive", className)}>
      <p className="border-b border-border/60 px-4 py-3 font-mono text-xs leading-relaxed text-muted-foreground">
        {paste}
      </p>
      <div className="flex items-start gap-2.5 px-4 py-3.5">
        <span
          className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground"
          aria-hidden
        >
          <Check className="size-2.5" />
        </span>
        <span>
          <span className="block text-sm font-medium leading-snug">{kept}</span>
          <span className="ledger-label mt-1.5 block text-brass">{register}</span>
        </span>
      </div>
    </div>
  );
}
