import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The Cookd seal — a "kept ledger" struck into a brass coin. A fine brass rim
 * (the "official record" cue) frames an open ledger that reads as a **C**: an
 * evergreen spine with a brass header rule (the line that's *kept*) and two
 * ragged entries below (the wins you've logged). Scales cleanly from 16px to
 * hero size.
 *
 * `animated` plays a one-time "write-in" reveal (the rim draws, the ledger
 * fills) plus a faint recurring brass glint on the header rule. `idle` adds a
 * very slow breathing — reserve it for high-visibility spots (the hero). Both
 * are pure CSS and fall back to the static mark under `prefers-reduced-motion`.
 */
export function Seal({
  className,
  title = "Cookd",
  tone = "default",
  animated = false,
  idle = false,
}: {
  className?: string;
  title?: string;
  /** "onPrimary" recolors the mark to read on an evergreen panel. */
  tone?: "default" | "onPrimary";
  animated?: boolean;
  idle?: boolean;
}) {
  const onPrimary = tone === "onPrimary";
  const ink = onPrimary ? "stroke-primary-foreground" : "stroke-primary";

  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      className={cn(
        "size-8",
        animated && "wp-seal--animated",
        idle && "wp-seal--idle",
        className,
      )}
      fill="none"
    >
      {/* coin rim */}
      <circle
        cx="24"
        cy="24"
        r="21.5"
        pathLength={1}
        className="wp-rim stroke-brass"
        strokeWidth="1.5"
      />
      {/* faint inner keyline — a debossed groove for coin depth */}
      <circle
        cx="24"
        cy="24"
        r="18"
        className={onPrimary ? "stroke-primary-foreground/20" : "stroke-foreground/15"}
        strokeWidth="0.75"
      />

      <g className="wp-seal-glyph">
        {/* header rule — the line that's "kept" (brass) */}
        <path
          d="M17.6 16 H30.6"
          pathLength={1}
          className="wp-rule-brass stroke-brass"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* spine — the C's back */}
        <path
          d="M17.6 16 V32"
          pathLength={1}
          className={cn("wp-ink wp-ink-2", ink)}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* base rule */}
        <path
          d="M17.6 32 H29.8"
          pathLength={1}
          className={cn("wp-ink wp-ink-3", ink)}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* logged entries — ragged, secondary */}
        <path
          d="M21 21.4 H29.2"
          pathLength={1}
          className={cn("wp-ink wp-ink-4", ink)}
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M21 25.8 H25.6"
          pathLength={1}
          className={cn("wp-ink wp-ink-5", ink)}
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
    </svg>
  );
}

/**
 * Cookd wordmark. `href` makes it a link; omit for a plain mark.
 */
export function Logo({
  href = "/",
  className,
  showText = true,
  animated = false,
}: {
  href?: string | null;
  className?: string;
  showText?: boolean;
  animated?: boolean;
}) {
  const inner = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Seal className="size-8 shrink-0" animated={animated} />
      {showText && (
        <span className="font-display text-[1.3rem] leading-none font-medium tracking-tight text-letterpress">
          Cookd
        </span>
      )}
    </span>
  );

  if (!href) return inner;

  return (
    <Link href={href} className="inline-flex items-center">
      {inner}
    </Link>
  );
}
