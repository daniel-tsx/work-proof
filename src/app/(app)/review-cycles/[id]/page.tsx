import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { CyclePrepSummary } from "@/components/review-cycles/cycle-prep-summary";
import { WinListItem } from "@/components/wins/win-list-item";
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
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { deleteReviewCycle } from "@/lib/actions/review-cycles";
import { formatDate } from "@/lib/format";
import { getReviewCycle } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Review cycle" };

export default async function ReviewCycleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const cycle = await getReviewCycle(id, user.id);
  if (!cycle) notFound();

  return (
    <div>
      <PageHeader title={cycle.name}>
        <Button
          variant="outline"
          render={<Link href={`/review-cycles/${id}/edit`} />}
        >
          <Pencil data-icon="inline-start" />
          Edit
        </Button>
        <ConfirmDelete
          action={deleteReviewCycle.bind(null, id)}
          title="Delete this review cycle?"
          description="The cycle will be removed. Its wins are kept, but unlinked from this cycle."
          successMessage="Review cycle deleted."
          redirectTo="/review-cycles"
        />
      </PageHeader>

      <div className="mb-6">
        <CyclePrepSummary cycle={cycle} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="flex flex-col gap-1.5">
                <CardTitle>Wins in this cycle</CardTitle>
                <CardDescription>{cycle.wins.length} captured</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href={`/wins/new?reviewCycleId=${id}`} />}
              >
                <Plus data-icon="inline-start" />
                Add win
              </Button>
            </CardHeader>
            <CardContent>
              {cycle.wins.length > 0 ? (
                <ul className="flex flex-col">
                  {cycle.wins.map((win, i) => (
                    <li key={win.id}>
                      {i > 0 && <Separator />}
                      <WinListItem win={win} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty className="border-0 py-6">
                  <EmptyHeader>
                    <EmptyTitle>No wins linked yet</EmptyTitle>
                    <EmptyDescription>
                      Capture wins and assign them to this cycle so your review
                      writes itself.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Period</span>
                <span className="text-right">
                  {formatDate(cycle.startDate)} – {formatDate(cycle.endDate)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Review date</span>
                <span>{formatDate(cycle.reviewDate)}</span>
              </div>
              {cycle.goal && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground">Goal</span>
                    <span>{cycle.goal}</span>
                  </div>
                </>
              )}
              {cycle.notes && (
                <>
                  <Separator />
                  <p className="whitespace-pre-line text-muted-foreground">
                    {cycle.notes}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
