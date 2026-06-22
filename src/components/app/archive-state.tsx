import { Seal } from "@/components/brand";
import { cn } from "@/lib/utils";

/**
 * The editorial "archive entry" used for error and 404 screens: a faint oversized
 * seal watermark, an optional brass rubber-stamp ("NOT ON FILE" / "MISPRINT"), a
 * mono eyebrow, a serif headline, and an actions row. Presentational only — pass
 * the buttons as children so both the client error boundary and the server 404
 * page can reuse it.
 */
export function ArchiveState({
  eyebrow,
  title,
  description,
  stamp,
  className,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  stamp?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative isolate flex min-h-[60vh] flex-col items-center justify-center overflow-hidden px-6 text-center",
        className
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 opacity-[0.04]"
      >
        <Seal className="size-[22rem] sm:size-[30rem]" />
      </span>

      {stamp && (
        <span className="mb-6 inline-flex -rotate-3 items-center rounded-md border-2 border-brass/70 px-3 py-1 font-mono text-xs font-semibold tracking-[0.12em] text-brass uppercase shadow-[inset_0_0_0_3px_var(--background)]">
          {stamp}
        </span>
      )}

      <p className="ledger-label">{eyebrow}</p>
      <h1 className="mt-3 font-display text-3xl font-medium tracking-tight text-balance text-letterpress sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-md text-sm/relaxed text-muted-foreground text-balance">
          {description}
        </p>
      )}

      {children && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {children}
        </div>
      )}
    </div>
  );
}
