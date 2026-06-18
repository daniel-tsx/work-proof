import { cn } from "@/lib/utils";

/** Small 5-dot visual for a win's evidence-strength score. */
export function StrengthDots({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`Evidence strength ${value} of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          className={cn(
            "size-1.5 rounded-full",
            i < value ? "bg-primary" : "bg-border",
          )}
        />
      ))}
    </span>
  );
}
