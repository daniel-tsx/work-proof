import Link from "next/link";
import { differenceInCalendarDays, parseISO } from "date-fns";
import {
  CalendarClock,
  FileText,
  ShieldAlert,
  ShieldCheck,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import type { Win } from "@/db/schema";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PrepWin = Pick<Win, "id" | "strengthScore">;

type CycleForPrep = {
  startDate: string | null;
  endDate: string | null;
  reviewDate: string | null;
  wins: PrepWin[];
};

/** Self-assessed strength mix, using the same buckets as Insights. */
function strengthBuckets(wins: PrepWin[]) {
  let strong = 0;
  let solid = 0;
  let early = 0;
  let unrated = 0;
  for (const w of wins) {
    const s = w.strengthScore;
    if (s == null) unrated += 1;
    else if (s >= 4) strong += 1;
    else if (s === 3) solid += 1;
    else early += 1;
  }
  return { strong, solid, early, unrated };
}

function daysLabel(reviewDate: string | null): { value: string; hint: string } {
  if (!reviewDate) return { value: "—", hint: "no review date" };
  let diff: number;
  try {
    diff = differenceInCalendarDays(parseISO(reviewDate), new Date());
  } catch {
    return { value: "—", hint: "no review date" };
  }
  if (diff > 0) {
    return { value: String(diff), hint: diff === 1 ? "day to review" : "days to review" };
  }
  if (diff === 0) return { value: "Today", hint: "review is today" };
  const past = Math.abs(diff);
  return { value: String(past), hint: past === 1 ? "day since review" : "days since review" };
}

const SEGMENTS = [
  { key: "strong", label: "Strong (4–5)", className: "bg-brass" },
  { key: "solid", label: "Solid (3)", className: "bg-primary" },
  { key: "early", label: "Early (1–2)", className: "bg-primary/30" },
  { key: "unrated", label: "Unrated", className: "bg-muted-foreground/25" },
] as const;

export function CyclePrepSummary({ cycle }: { cycle: CycleForPrep }) {
  const counts = strengthBuckets(cycle.wins);
  const total = cycle.wins.length;
  const needsWork = counts.early + counts.unrated;
  const days = daysLabel(cycle.reviewDate);

  const range = new URLSearchParams();
  if (cycle.startDate) range.set("from", cycle.startDate);
  if (cycle.endDate) range.set("to", cycle.endDate);
  const prepHref = `/prep${range.toString() ? `?${range}` : ""}`;

  const winIds = cycle.wins.map((w) => w.id);
  const bragHref = winIds.length
    ? `/brag-docs/new?winIds=${winIds.join(",")}`
    : "/brag-docs/new";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Preparation</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat icon={CalendarClock} value={days.value} hint={days.hint} />
          <Stat
            icon={Trophy}
            value={String(total)}
            hint={total === 1 ? "win in cycle" : "wins in cycle"}
          />
          <Stat
            icon={ShieldCheck}
            value={String(counts.strong)}
            hint="strong evidence"
          />
          <Stat
            icon={ShieldAlert}
            value={String(needsWork)}
            hint="need strengthening"
          />
        </div>

        {total > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex h-2 overflow-hidden rounded-full bg-muted">
              {SEGMENTS.map((seg) => {
                const n = counts[seg.key];
                if (n === 0) return null;
                return (
                  <div
                    key={seg.key}
                    className={seg.className}
                    style={{ width: `${(n / total) * 100}%` }}
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {SEGMENTS.map((seg) => (
                <span
                  key={seg.key}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <span className={`size-2 rounded-full ${seg.className}`} />
                  {seg.label} · {counts[seg.key]}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button render={<Link href={prepHref} />}>
            <Target data-icon="inline-start" />
            Analyze this cycle
          </Button>
          <Button variant="outline" render={<Link href={bragHref} />}>
            <FileText data-icon="inline-start" />
            Generate review draft
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({
  icon: Icon,
  value,
  hint,
}: {
  icon: LucideIcon;
  value: string;
  hint: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Icon className="size-4 text-muted-foreground" />
      <span className="font-display text-2xl font-medium leading-none">
        {value}
      </span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </div>
  );
}
