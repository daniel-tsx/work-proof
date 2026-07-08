import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";

import { ConfirmDelete } from "@/components/app/confirm-delete";
import { PageHeader } from "@/components/app/page-header";
import { GoalCoachPanel } from "@/components/goals/goal-coach-panel";
import { GoalStatusBadge } from "@/components/goals/goal-status-badge";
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
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { deleteGoal } from "@/lib/actions/goals";
import { getEntitlements } from "@/lib/billing/queries";
import { goalConfidenceLabel, learningSourceTypeLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { getGoal } from "@/lib/queries/goals";
import { listRubricOptions } from "@/lib/queries/rubrics";
import { listWinsByIds } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Goal" };

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const goal = await getGoal(id, user.id);
  if (!goal) notFound();

  const [linkedWins, entitlements, rubrics] = await Promise.all([
    listWinsByIds(user.id, goal.linkedWinIds),
    getEntitlements(user.id),
    listRubricOptions(user.id),
  ]);

  return (
    <div>
      <PageHeader title={goal.title}>
        <Button variant="outline" render={<Link href={`/goals/${id}/edit`} />}>
          <Pencil data-icon="inline-start" />
          Edit
        </Button>
        <ConfirmDelete
          action={deleteGoal.bind(null, id)}
          title="Delete this goal?"
          description="The goal will be removed. Your wins and learning entries are kept."
          successMessage="Goal deleted."
          redirectTo="/goals"
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {(goal.description || goal.successMetric) && (
            <Card>
              <CardContent className="flex flex-col gap-5">
                {goal.description && (
                  <p className="whitespace-pre-line text-lg leading-relaxed">
                    {goal.description}
                  </p>
                )}
                {goal.successMetric && (
                  <div className="rounded-lg border border-brass/25 bg-brass/5 px-4 py-3">
                    <span className="ledger-label text-brass">
                      Success metric
                    </span>
                    <p className="mt-1 font-medium">{goal.successMetric}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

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
                      Edit this goal to connect the wins that show progress
                      toward it.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button
                      variant="outline"
                      render={<Link href={`/goals/${id}/edit`} />}
                    >
                      Link wins
                    </Button>
                  </EmptyContent>
                </Empty>
              )}
            </CardContent>
          </Card>

          <GoalCoachPanel
            goalId={goal.id}
            canAnalyze={entitlements.canUseAdvancedGoalAnalysis}
            canMapEvidence={entitlements.canUseAdvancedEvidenceLinks}
            linkedWins={linkedWins.map((w) => ({ id: w.id, title: w.title }))}
            rubrics={rubrics.map((r) => ({ id: r.id, name: r.name }))}
          />

          {goal.learningEntries.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Learning toward this goal</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col">
                  {goal.learningEntries.map((entry, i) => (
                    <li key={entry.id}>
                      {i > 0 && <Separator />}
                      <Link
                        href={`/learning/${entry.id}`}
                        className="flex items-start justify-between gap-4 py-3 transition-colors hover:text-primary"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="font-medium leading-snug">
                            {entry.title}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(entry.entryDate)}
                          </span>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                          {learningSourceTypeLabel(entry.sourceType)}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="ledger-label">Status</span>
                <GoalStatusBadge status={goal.status} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="ledger-label">Confidence</span>
                <span>{goalConfidenceLabel(goal.confidence)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="ledger-label">Target date</span>
                <span>{formatDate(goal.targetDate)}</span>
              </div>
              {goal.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {goal.skills.map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
              {goal.notes && (
                <>
                  <Separator />
                  <p className="text-muted-foreground">{goal.notes}</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
