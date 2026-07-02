import type { Metadata } from "next";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Plus, Sparkles, Trophy, Wand2 } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { WinCard } from "@/components/wins/win-card";
import { WinsFilters } from "@/components/wins/wins-filters";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { listProjectOptions } from "@/lib/queries/projects";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { getUsedSkills, listWins, type WinFilters } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Wins" };

function str(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

/** Groups date-sorted wins into month sections, preserving the incoming order. */
function groupByMonth<T extends { winDate: string }>(items: T[]) {
  const groups: { key: string; label: string; items: T[] }[] = [];
  const index = new Map<string, number>();
  for (const item of items) {
    let key = "undated";
    let label = "Undated";
    try {
      const d = parseISO(item.winDate);
      key = format(d, "yyyy-MM");
      label = format(d, "MMMM yyyy");
    } catch {
      /* fall back to the "Undated" bucket */
    }
    let at = index.get(key);
    if (at === undefined) {
      at = groups.length;
      index.set(key, at);
      groups.push({ key, label, items: [] });
    }
    groups[at].items.push(item);
  }
  return groups;
}

export default async function WinsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  const filters: WinFilters = {
    projectId: str(sp.project),
    reviewCycleId: str(sp.cycle),
    category: str(sp.category),
    skill: str(sp.skill),
    from: str(sp.from),
    to: str(sp.to),
    q: str(sp.q),
  };

  const [wins, projects, cycles, skills] = await Promise.all([
    listWins(user.id, filters),
    listProjectOptions(user.id),
    listReviewCycleOptions(user.id),
    getUsedSkills(user.id),
  ]);

  const hasFilters = Object.values(filters).some(Boolean);
  const months = groupByMonth(wins);

  return (
    <div>
      <PageHeader
        eyebrow={`${wins.length} ${wins.length === 1 ? "entry" : "entries"}`}
        title="Wins"
        description="Your private record of everything you cook. Log the small stuff too — it adds up."
      >
        <Button variant="outline" render={<Link href="/wins/quick" />}>
          <Wand2 data-icon="inline-start" />
          Quick capture
        </Button>
        <Button render={<Link href="/wins/new" />}>
          <Plus data-icon="inline-start" />
          New win
        </Button>
      </PageHeader>

      <WinsFilters projects={projects} cycles={cycles} skills={skills} />

      {wins.length > 0 ? (
        <div className="flex flex-col gap-8">
          {months.map((month) => (
            <section key={month.key}>
              <div className="mb-4 flex items-center gap-4">
                <div className="flex shrink-0 items-baseline gap-3">
                  {/* Month stop — echoes the landing's year-spine markers. */}
                  <span
                    className="size-2.5 shrink-0 self-center rounded-full border-2 border-brass bg-background"
                    aria-hidden
                  />
                  <h2 className="font-display text-lg font-medium tracking-tight">
                    {month.label}
                  </h2>
                  <span className="ledger-label">
                    {month.items.length}{" "}
                    {month.items.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                <span className="rule-brass flex-1" aria-hidden />
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {month.items.map((win) => (
                  <WinCard key={win.id} win={win} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : hasFilters ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Trophy />
            </EmptyMedia>
            <EmptyTitle>No wins match these filters</EmptyTitle>
            <EmptyDescription>
              Try widening your search or clearing some filters.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" render={<Link href="/wins" />}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Trophy />
            </EmptyMedia>
            <EmptyTitle>No wins captured yet</EmptyTitle>
            <EmptyDescription>
              Have months of work to log? Brain-dump everything you remember and
              we&rsquo;ll turn it into structured wins — or start with one recent
              thing. Every entry is future evidence.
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
    </div>
  );
}
