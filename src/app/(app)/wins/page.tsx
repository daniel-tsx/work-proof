import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Trophy, Wand2 } from "lucide-react";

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

  return (
    <div>
      <PageHeader
        eyebrow={`${wins.length} ${wins.length === 1 ? "entry" : "entries"}`}
        title="Wins"
        description="Your private record of impact. Capture small wins too — they add up."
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
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {wins.map((win) => (
            <WinCard key={win.id} win={win} />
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
        </Empty>
      ) : (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Trophy />
            </EmptyMedia>
            <EmptyTitle>No wins captured yet</EmptyTitle>
            <EmptyDescription>
              Start with something recent — a problem you solved, someone you
              helped, a decision you drove. Every entry is future evidence.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/wins/new" />}>
              <Plus data-icon="inline-start" />
              Capture your first win
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}
