import type { Metadata } from "next";
import Link from "next/link";
import { Goal as GoalIcon, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { GoalStatusBadge } from "@/components/goals/goal-status-badge";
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
import { goalConfidenceLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { listGoals } from "@/lib/queries/goals";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Goals" };

export default async function GoalsPage() {
  const user = await requireUser();
  const goals = await listGoals(user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Look ahead"
        title="Goals"
        description="Track what you're working toward, and link the wins that prove progress."
      >
        <Button render={<Link href="/goals/new" />}>
          <Plus data-icon="inline-start" />
          New goal
        </Button>
      </PageHeader>

      {goals.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GoalIcon />
            </EmptyMedia>
            <EmptyTitle>No goals yet</EmptyTitle>
            <EmptyDescription>
              Set a goal to give your wins direction — a skill to grow, a project
              to land, or a level to reach.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/goals/new" />}>
              <Plus data-icon="inline-start" />
              Set your first goal
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <Card
              key={goal.id}
              className="relative transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brass/30"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="leading-snug">
                    <Link
                      href={`/goals/${goal.id}`}
                      className="after:absolute after:inset-0 hover:text-primary"
                    >
                      {goal.title}
                    </Link>
                  </CardTitle>
                  <GoalStatusBadge status={goal.status} />
                </div>
                {goal.targetDate && (
                  <CardDescription>
                    Target {formatDate(goal.targetDate)}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                {goal.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {goal.description}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline">
                    {goalConfidenceLabel(goal.confidence)} confidence
                  </Badge>
                  {goal.linkedWinIds.length > 0 && (
                    <Badge variant="secondary">
                      {goal.linkedWinIds.length} win
                      {goal.linkedWinIds.length === 1 ? "" : "s"}
                    </Badge>
                  )}
                  {goal.skills.slice(0, 2).map((skill) => (
                    <Badge key={skill} variant="secondary">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
