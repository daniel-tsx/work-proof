import { Counter } from "@/components/motion/counter";

/** Compact secondary metric used in summary "ledger" bands (mono label + serif numeral). */
export function LedgerStat({
  label,
  value,
  suffix,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  suffix?: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col gap-1 px-5 first:pl-0 sm:py-1">
      <span className="ledger-label flex items-center gap-1.5">
        <Icon className="size-3 text-brass" />
        {label}
      </span>
      <span className="font-display text-2xl font-medium tabular-nums">
        <Counter value={value} suffix={suffix} />
      </span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  );
}
