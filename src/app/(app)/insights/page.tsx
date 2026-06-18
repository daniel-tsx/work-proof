import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Plus, TrendingUp, Trophy, Users } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Counter } from "@/components/motion/counter";
import { BarList, MonthBars } from "@/components/insights/charts";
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
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Insights" };

function StatTile({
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
    <Card>
      <CardHeader>
        <CardDescription className="ledger-label flex items-center gap-2">
          <Icon className="size-3.5 text-brass" />
          {label}
        </CardDescription>
        <CardTitle className="font-display text-4xl font-medium tabular-nums">
          <Counter value={value} suffix={suffix} />
        </CardTitle>
      </CardHeader>
      <CardContent className="-mt-1 text-sm text-muted-foreground">
        {hint}
      </CardContent>
    </Card>
  );
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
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

  return (
    <div>
      <PageHeader
        eyebrow="Analysis"
        title="Insights"
        description="Patterns in your impact — themes, cadence, and where your evidence is strong or thin."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Total wins"
          value={data.totalWins}
          hint="Pieces of evidence you can reuse."
          icon={Trophy}
        />
        <StatTile
          label="This month"
          value={data.winsThisMonth}
          hint="Keep a steady cadence."
          icon={TrendingUp}
        />
        <StatTile
          label="Capture streak"
          value={data.streakWeeks}
          suffix=" wk"
          hint={
            data.streakWeeks > 0
              ? "Consecutive weeks with a win."
              : "Log a win to start a streak."
          }
          icon={Flame}
        />
        <StatTile
          label="Collaborators"
          value={data.collaborators}
          hint="Distinct people & teams credited."
          icon={Users}
        />
      </div>

      <div className="mt-6">
        <ChartCard
          title="Wins over time"
          description="Last 12 months. Consistency beats a last-minute scramble."
        >
          <MonthBars data={data.winsPerMonth} />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Impact by category"
          description="Where your captured impact concentrates."
        >
          <BarList items={data.categoryDistribution} />
        </ChartCard>

        <ChartCard
          title="Evidence strength"
          description="How much of your evidence is review-ready."
        >
          <BarList items={data.strengthMix} />
        </ChartCard>

        {data.topSkills.length > 0 && (
          <ChartCard
            title="Top skills"
            description="The skills your wins most demonstrate."
          >
            <BarList items={data.topSkills} />
          </ChartCard>
        )}

        {data.topProjects.length > 0 && (
          <ChartCard
            title="Most active projects"
            description="Where your wins are clustering."
          >
            <BarList items={data.topProjects} />
          </ChartCard>
        )}
      </div>
    </div>
  );
}
