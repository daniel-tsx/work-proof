import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The WorkProof seal — an engraved monogram medallion. A notched brass ring
 * (the "official record" cue), a fine inner ring, a serif-weight "W" monogram,
 * and a brass jewel at twelve o'clock. Scales cleanly from 20px to hero size.
 */
export function Seal({
  className,
  title = "WorkProof",
  tone = "default",
}: {
  className?: string;
  title?: string;
  /** "onPrimary" recolors the monogram to read on an evergreen panel. */
  tone?: "default" | "onPrimary";
}) {
  const onPrimary = tone === "onPrimary";
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={title}
      className={cn("size-8", className)}
      fill="none"
    >
      {/* outer rim */}
      <circle cx="24" cy="24" r="22.25" className="stroke-brass" strokeWidth="1.25" />
      {/* notched engine-turned ring */}
      <circle
        cx="24"
        cy="24"
        r="19"
        className="stroke-brass"
        strokeWidth="2.5"
        strokeDasharray="0.6 2.9"
        opacity="0.75"
      />
      {/* inner keyline */}
      <circle
        cx="24"
        cy="24"
        r="15.5"
        className={onPrimary ? "stroke-primary-foreground/30" : "stroke-foreground/25"}
        strokeWidth="1"
      />
      {/* brass jewel at twelve o'clock */}
      <path d="M24 7.4 L25.9 10.6 L24 13.8 L22.1 10.6 Z" className="fill-brass" />
      {/* W monogram */}
      <path
        d="M14.6 19 L18 30.8 L24 23.4 L30 30.8 L33.4 19"
        className={onPrimary ? "stroke-primary-foreground" : "stroke-primary"}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Seal className="size-8 shrink-0" />
      {showText && (
        <span className="font-display text-[1.3rem] leading-none font-medium tracking-tight text-letterpress">
          WorkProof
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
