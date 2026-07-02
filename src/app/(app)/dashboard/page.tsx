import type { Metadata } from "next";
import Link from "next/link";
import { differenceInCalendarDays, parseISO } from "date-fns";
import {
  ArrowRight,
  CalendarClock,
  FileText,
  Flame,
  PenLine,
  Plus,
  Sparkles,
  Trophy,
  Wand2,
} from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { LedgerStat } from "@/components/app/ledger-stat";
import { Counter } from "@/components/motion/counter";
import { Sparkline } from "@/components/insights/charts";
import { Badge } from "@/components/ui/badge";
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
import { Separator } from "@/components/ui/separator";
import { getDashboardData } from "@/lib/queries/dashboard";
import { getProfile } from "@/lib/queries/profile";
import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [data, profile] = await Promise.all([
    getDashboardData(user.id),
    getProfile(user.id),
  ]);
  const firstName = user.name.split(" ")[0] || "there";
  const hasWins = data.totalWins > 0;

  const cadence = profile?.captureReminderCadence ?? "weekly";
  const nudgeDue =
    hasWins &&
    cadence !== "off" &&
    (cadence === "biweekly"
      ? data.winsLast14Days === 0
      : data.winsThisWeek === 0);

  const daysToReview = data.nextReviewCycle?.reviewDate
    ? differenceInCalendarDays(parseISO(data.nextReviewCycle.reviewDate), new Date())
    : null;

  const maxCategory = Math.max(...data.topCategories.map((c) => c.value), 1);

  return (
    <div>
      <PageHeader
        eyebrow="Your year, kept"
        title={`Welcome back, ${firstName}`}
        description="A calm overview of the year so far. Keep a win when it happens — weekly or whenever — and review season takes care of itself."
      >
        <Button variant="outline" render={<Link href="/wins/quick" />}>
          <Wand2 data-icon="inline-start" />
          Quick capture
        </Button>
        <Button variant="outline" render={<Link href="/brag-docs/new" />}>
          <Sparkles data-icon="inline-start" />
          Generate brag doc
        </Button>
        <Button render={<Link href="/wins/new" />}>
          <Plus data-icon="inline-start" />
          New win
        </Button>
      </PageHeader>

      {nudgeDue && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-brass/30 bg-brass/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Flame className="size-5 shrink-0 text-brass" />
            <div>
              <p className="font-medium">
                No win logged{" "}
                {cadence === "biweekly" ? "in two weeks" : "this week"} yet
              </p>
              <p className="text-sm text-muted-foreground">
                A one-line note now saves a scramble at review time.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" render={<Link href="/reflect" />}>
              Reflect
            </Button>
            <Button render={<Link href="/wins/quick" />}>
              <Wand2 data-icon="inline-start" />
              Quick capture
            </Button>
          </div>
        </div>
      )}

      {/* Overview ledger — featured total + recent-momentum sparkline. */}
      <Card className="relative overflow-hidden">
        <span className="wp-grain" aria-hidden />
        <CardContent className="relative grid gap-6 px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.6fr)] lg:items-center">
          <div className="flex flex-col gap-1">
            <span className="ledger-label flex items-center gap-1.5">
              <Trophy className="size-3 text-brass" />
              Wins kept
            </span>
            <span className="font-display text-5xl font-medium tabular-nums text-letterpress">
              <Counter value={data.totalWins} />
            </span>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground text-pretty">
              {hasWins
                ? "Each entry is reusable evidence for review season."
                : "Keep your first win — it takes about twenty seconds."}
            </p>
          </div>

          <div className="flex flex-col gap-4 border-t pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div className="flex items-center justify-between gap-2">
              <span className="ledger-label">Recent momentum</span>
              <span className="text-xs tabular-nums text-muted-foreground">
                Last 12 weeks · {data.winsRecentWeeks}{" "}
                {data.winsRecentWeeks === 1 ? "win" : "wins"}
              </span>
            </div>
            <Sparkline data={data.recentActivity} className="h-10" />
            <div className="grid grid-cols-3 divide-x divide-border border-t pt-4">
              <LedgerStat
                label="This month"
                value={data.winsThisMonth}
                hint="So far"
                icon={Sparkles}
              />
              <LedgerStat
                label="This week"
                value={data.winsThisWeek}
                hint="So far"
                icon={CalendarClock}
              />
              <LedgerStat
                label="Streak"
                value={data.streakWeeks}
                suffix=" wk"
                hint="Consecutive"
                icon={Flame}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div className="flex flex-col gap-1.5">
              <CardTitle>Recent wins</CardTitle>
              <CardDescription>Your latest captured evidence.</CardDescription>
            </div>
            {hasWins && (
              <Button variant="ghost" size="sm" render={<Link href="/wins" />}>
                View all
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {hasWins ? (
              <ul className="flex flex-col">
                {data.recentWins.map((win, i) => (
                  <li key={win.id}>
                    {i > 0 && <Separator />}
                    <Link
                      href={`/wins/${win.id}`}
                      className="group flex items-start gap-3 py-3"
                    >
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass/50 transition-colors group-hover:bg-brass"
                        aria-hidden
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="font-medium leading-snug transition-colors group-hover:text-primary">
                          {win.title}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                          {formatDate(win.winDate)}
                          {win.project ? ` · ${win.project.name}` : ""}
                        </span>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {impactCategoryLabel(win.impactCategory)}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty className="border-0 py-6">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Trophy />
                  </EmptyMedia>
                  <EmptyTitle>No wins yet</EmptyTitle>
                  <EmptyDescription>
                    New here? Brain-dump everything you&rsquo;ve done lately and
                    we&rsquo;ll structure it — or capture one win at a time.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button render={<Link href="/wins/backfill" />}>
                    <Sparkles data-icon="inline-start" />
                    Catch up your archive
                  </Button>
                  <Button variant="outline" render={<Link href="/wins/new" />}>
                    <Plus data-icon="inline-start" />
                    Capture one win
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarClock className="size-4 text-brass" />
                Next review
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.nextReviewCycle ? (
                <div className="flex flex-col gap-2">
                  {daysToReview !== null && (
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-4xl font-medium tabular-nums">
                        {daysToReview === 0 ? "Today" : daysToReview}
                      </span>
                      {daysToReview > 0 && (
                        <span className="text-sm text-muted-foreground">
                          {daysToReview === 1 ? "day away" : "days away"}
                        </span>
                      )}
                    </div>
                  )}
                  <span className="font-medium">
                    {data.nextReviewCycle.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Review on {formatDate(data.nextReviewCycle.reviewDate)}
                  </span>
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto justify-start p-0"
                    render={
                      <Link href={`/review-cycles/${data.nextReviewCycle.id}`} />
                    }
                  >
                    Open review cycle
                    <ArrowRight data-icon="inline-end" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No upcoming review set.{" "}
                  <Link
                    href="/review-cycles/new"
                    className="font-medium text-foreground underline-offset-4 hover:underline"
                  >
                    Add a review cycle
                  </Link>{" "}
                  to start preparing early.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">Impact by category</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/insights" />}
              >
                Insights
                <ArrowRight data-icon="inline-end" />
              </Button>
            </CardHeader>
            <CardContent>
              {data.topCategories.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {data.topCategories.map((c) => (
                    <li key={c.category} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span>{impactCategoryLabel(c.category)}</span>
                        <span className="font-medium tabular-nums text-muted-foreground">
                          {c.value}
                        </span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-brass"
                          style={{ width: `${(c.value / maxCategory) * 100}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Your impact areas will appear here as you add wins.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="size-4" />
                Ready to summarize?
              </CardTitle>
              <CardDescription>
                Turn selected wins into a review draft, promotion packet, or
                resume bullets.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Button
                variant="outline"
                className="w-full"
                render={<Link href="/brag-docs/new" />}
              >
                <Sparkles data-icon="inline-start" />
                Generate a brag doc
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                render={<Link href="/reflect" />}
              >
                <PenLine data-icon="inline-start" />
                Weekly reflection
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
