import type { Metadata } from "next";
import Link from "next/link";
import {
  Flame,
  Minus,
  Plus,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
} from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Counter } from "@/components/motion/counter";
import {
  BarList,
  QualityGate,
  TrendArea,
} from "@/components/insights/charts";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getInsights } from "@/lib/queries/insights";
import { cn } from "@/lib/utils";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Insights" };

/** Compact secondary metric in the summary ledger. */
function LedgerStat({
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

/** Period-over-period delta chip for the momentum trend. */
function DeltaChip({ delta }: { delta: number }) {
  const Icon = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const tone =
    delta > 0
      ? "border-brass/40 bg-brass/10 text-brass-foreground"
      : "border-border bg-muted text-muted-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums",
        tone,
      )}
    >
      <Icon className="size-3.5" />
      {delta > 0 ? "+" : ""}
      {delta}% vs prior 6 mo
    </span>
  );
}

export default async function InsightsPage() {
  const user = await requireUser();
  const data = await getInsights(user.id);

  if (data.totalWins === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Analysis"
          title="Insights"
          description="Patterns in your impact — themes, cadence, and where your evidence is strong or thin."
        />
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TrendingUp />
            </EmptyMedia>
            <EmptyTitle>No data yet</EmptyTitle>
            <EmptyDescription>
              Capture a few wins and your trends, themes, and skill patterns will
              appear here.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/wins/quick" />}>
              <Plus data-icon="inline-start" />
              Capture a win
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const months = data.winsPerMonth;
  const recent6 = months.slice(6).reduce((a, b) => a + b.value, 0);
  const prior6 = months.slice(0, 6).reduce((a, b) => a + b.value, 0);
  const momentumDelta =
    prior6 === 0
      ? recent6 > 0
        ? 100
        : 0
      : Math.round(((recent6 - prior6) / prior6) * 100);

  return (
    <div>
      <PageHeader
        eyebrow="Analysis"
        title="Insights"
        description="Patterns in your impact — themes, cadence, and where your evidence is strong or thin."
      />

      {/* Summary ledger — a featured headline number, then secondary metrics. */}
      <Card className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />
        <CardContent className="relative grid gap-6 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-center">
          <div className="flex flex-col gap-1">
            <span className="ledger-label flex items-center gap-1.5">
              <Trophy className="size-3 text-brass" />
              Wins captured
            </span>
            <span className="font-display text-5xl font-medium tabular-nums text-letterpress">
              <Counter value={data.totalWins} />
            </span>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground text-pretty">
              Every entry is reusable evidence for your next review, promotion, or
              resume.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-3 sm:divide-x sm:divide-border sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <LedgerStat
              label="This month"
              value={data.winsThisMonth}
              hint="Keep a steady cadence."
              icon={TrendingUp}
            />
            <LedgerStat
              label="Capture streak"
              value={data.streakWeeks}
              suffix=" wk"
              hint={
                data.streakWeeks > 0
                  ? "Consecutive weeks."
                  : "Log a win to start."
              }
              icon={Flame}
            />
            <LedgerStat
              label="Collaborators"
              value={data.collaborators}
              hint="People & teams credited."
              icon={Users}
            />
          </div>
        </CardContent>
      </Card>

      {/* Momentum trend — area + line with a period-over-period delta. */}
      <Card className="mt-6">
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="text-base">Wins over time</CardTitle>
            <CardDescription>
              Last 12 months. Consistency beats a last-minute scramble.
            </CardDescription>
          </div>
          <DeltaChip delta={momentumDelta} />
        </CardHeader>
        <CardContent>
          <TrendArea data={data.winsPerMonth} />
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Evidence strength</CardTitle>
            <CardDescription>
              How much of your evidence is review-ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QualityGate counts={data.strengthCounts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Impact by category</CardTitle>
            <CardDescription>
              Where your captured impact concentrates.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BarList items={data.categoryDistribution} rank />
          </CardContent>
        </Card>

        {data.topSkills.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Top skills</CardTitle>
              <CardDescription>
                The skills your wins most demonstrate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BarList items={data.topSkills} tone="brass" rank />
            </CardContent>
          </Card>
        )}

        {data.topProjects.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Most active projects</CardTitle>
              <CardDescription>Where your wins are clustering.</CardDescription>
            </CardHeader>
            <CardContent>
              <BarList items={data.topProjects} rank />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
