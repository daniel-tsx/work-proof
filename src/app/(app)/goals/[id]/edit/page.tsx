import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { GoalForm } from "@/components/goals/goal-form";
import { getGoal } from "@/lib/queries/goals";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { listWinsForLinking } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit goal" };

export default async function EditGoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [goal, cycles, wins] = await Promise.all([
    getGoal(id, user.id),
    listReviewCycleOptions(user.id),
    listWinsForLinking(user.id),
  ]);
  if (!goal) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit goal" description={goal.title} />
      <GoalForm goal={goal} cycles={cycles} wins={wins} />
    </div>
  );
}
