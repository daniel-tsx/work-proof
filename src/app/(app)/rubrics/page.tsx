import type { Metadata } from "next";
import Link from "next/link";
import { ListChecks, Pencil, Plus, Target, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { ProUpgradeCard } from "@/components/billing/pro-upgrade-card";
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
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { deleteRubric } from "@/lib/actions/rubrics";
import { getEntitlements } from "@/lib/billing/queries";
import { careerLevelLabel, careerTrackLabel } from "@/lib/constants";
import { listRubrics } from "@/lib/queries/rubrics";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Rubrics" };

export default async function RubricsPage() {
  const user = await requireUser();
  const [rubrics, { canUseCustomRubrics }] = await Promise.all([
    listRubrics(user.id),
    getEntitlements(user.id),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Promotion"
        title="Custom rubrics"
        description="Save your company's promotion rubric, then run readiness analysis against it — not just Cookd's generic competencies."
      >
        {canUseCustomRubrics && (
          <Button render={<Link href="/rubrics/new" />}>
            <Plus data-icon="inline-start" />
            New rubric
          </Button>
        )}
      </PageHeader>

      {!canUseCustomRubrics && (
        <div className="mb-6">
          <ProUpgradeCard
            title="Custom rubrics are a Pro feature"
            description="Free includes readiness analysis against Cookd's default rubric. Upgrade to save your own company rubrics and analyze against them."
          />
        </div>
      )}

      {rubrics.length === 0 ? (
        canUseCustomRubrics ? (
          <Empty className="rounded-xl border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ListChecks />
              </EmptyMedia>
              <EmptyTitle>No rubrics yet</EmptyTitle>
              <EmptyDescription>
                Add your company&rsquo;s competency framework for a target level.
                You can start from Cookd&rsquo;s defaults and edit from there.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link href="/rubrics/new" />}>
                <Plus data-icon="inline-start" />
                Create your first rubric
              </Button>
            </EmptyContent>
          </Empty>
        ) : null
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rubrics.map((rubric) => (
            <Card key={rubric.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="leading-snug">
                    <Link
                      href={`/rubrics/${rubric.id}/edit`}
                      className="hover:text-primary"
                    >
                      {rubric.name}
                    </Link>
                  </CardTitle>
                  <Badge variant="secondary" className="shrink-0">
                    {rubric.competencies.length} competenc
                    {rubric.competencies.length === 1 ? "y" : "ies"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <Badge variant="outline" className="w-fit gap-1.5">
                  <Target className="size-3.5" />
                  {careerLevelLabel(rubric.targetLevel)} ·{" "}
                  {careerTrackLabel(rubric.track)}
                </Badge>
                <div className="mt-auto flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={`/prep?rubric=${rubric.id}`} />}
                  >
                    <Target data-icon="inline-start" />
                    Analyze
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    render={<Link href={`/rubrics/${rubric.id}/edit`} />}
                  >
                    <Pencil data-icon="inline-start" />
                    Edit
                  </Button>
                  <ConfirmDelete
                    action={deleteRubric.bind(null, rubric.id)}
                    title="Delete this rubric?"
                    description="The rubric will be removed. Saved readiness reports that used it are kept."
                    successMessage="Rubric deleted."
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="ml-auto text-muted-foreground"
                        aria-label="Delete rubric"
                      >
                        <Trash2 />
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
