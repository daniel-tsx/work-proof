import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";

import { ConfirmDelete } from "@/components/app/confirm-delete";
import { PageHeader } from "@/components/app/page-header";
import { LearningSourceBadge } from "@/components/learning/learning-source-badge";
import { LearningSynthesisPanel } from "@/components/learning/learning-synthesis-panel";
import { WinListItem } from "@/components/wins/win-list-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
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
import { deleteLearningEntry } from "@/lib/actions/learning";
import { getEntitlements } from "@/lib/billing/queries";
import { formatDate } from "@/lib/format";
import { getLearningEntry } from "@/lib/queries/learning";
import { listWinsByIds } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Learning entry" };

export default async function LearningDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const entry = await getLearningEntry(id, user.id);
  if (!entry) notFound();

  const [linkedWins, { canUseLearningSynthesis }] = await Promise.all([
    listWinsByIds(user.id, entry.linkedWinIds),
    getEntitlements(user.id),
  ]);

  return (
    <div>
      <PageHeader title={entry.title}>
        <Button variant="outline" render={<Link href={`/learning/${id}/edit`} />}>
          <Pencil data-icon="inline-start" />
          Edit
        </Button>
        <ConfirmDelete
          action={deleteLearningEntry.bind(null, id)}
          title="Delete this entry?"
          description="The learning entry will be removed. Your wins and goals are kept."
          successMessage="Entry deleted."
          redirectTo="/learning"
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              {entry.summary && (
                <div className="flex flex-col gap-1">
                  <span className="ledger-label">Summary</span>
                  <p className="text-muted-foreground">{entry.summary}</p>
                </div>
              )}
              {entry.lesson && (
                <div className="flex flex-col gap-1">
                  <span className="ledger-label">Key takeaway</span>
                  <p className="text-muted-foreground">{entry.lesson}</p>
                </div>
              )}
              {entry.nextStep && (
                <div className="flex flex-col gap-1">
                  <span className="ledger-label">Next step</span>
                  <p className="text-muted-foreground">{entry.nextStep}</p>
                </div>
              )}
              {!entry.summary && !entry.lesson && !entry.nextStep && (
                <p className="text-muted-foreground">
                  No notes yet. Edit this entry to add a summary, takeaway, or
                  next step.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Linked wins</CardTitle>
            </CardHeader>
            <CardContent>
              {linkedWins.length > 0 ? (
                <ul className="flex flex-col">
                  {linkedWins.map((win, i) => (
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
                      Edit this entry to connect the wins it helped you produce.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>

          <LearningSynthesisPanel
            entryId={entry.id}
            canSynthesize={canUseLearningSynthesis}
            linkedWins={linkedWins.map((w) => ({ id: w.id, title: w.title }))}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="ledger-label">Date</span>
                <span>{formatDate(entry.entryDate)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="ledger-label">Source</span>
                <LearningSourceBadge sourceType={entry.sourceType} />
              </div>
              {entry.skill && (
                <div className="flex items-center justify-between gap-4">
                  <span className="ledger-label">Skill</span>
                  <Badge variant="outline">{entry.skill}</Badge>
                </div>
              )}
              {entry.goal && (
                <div className="flex items-center justify-between gap-4">
                  <span className="ledger-label">Goal</span>
                  <Link
                    href={`/goals/${entry.goal.id}`}
                    className="text-right hover:text-primary"
                  >
                    {entry.goal.title}
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
