import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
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
import { formatDate } from "@/lib/format";
import { listReviewCycles } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Review cycles" };

export default async function ReviewCyclesPage() {
  const user = await requireUser();
  const cycles = await listReviewCycles(user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Timeline"
        title="Review cycles"
        description="Define the windows you're collecting evidence for, and prepare early instead of all at once."
      >
        <Button render={<Link href="/review-cycles/new" />}>
          <Plus data-icon="inline-start" />
          New review cycle
        </Button>
      </PageHeader>

      {cycles.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarCheck />
            </EmptyMedia>
            <EmptyTitle>No review cycles yet</EmptyTitle>
            <EmptyDescription>
              Create a cycle like &ldquo;2026 H1 Performance Review&rdquo; or
              &ldquo;Promotion Packet Q3&rdquo; and link wins to it as you go.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/review-cycles/new" />}>
              <Plus data-icon="inline-start" />
              Create your first cycle
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cycles.map((cycle) => (
            <Card
              key={cycle.id}
              className="transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brass/30"
            >
              <CardHeader>
                <CardTitle className="leading-snug">
                  <Link
                    href={`/review-cycles/${cycle.id}`}
                    className="hover:text-primary"
                  >
                    {cycle.name}
                  </Link>
                </CardTitle>
                <CardDescription>
                  {cycle.reviewDate
                    ? `Review on ${formatDate(cycle.reviewDate)}`
                    : "No review date set"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                {cycle.goal && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {cycle.goal}
                  </p>
                )}
                <div className="mt-auto">
                  <Badge variant="outline">
                    {cycle.winCount} win{cycle.winCount === 1 ? "" : "s"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
