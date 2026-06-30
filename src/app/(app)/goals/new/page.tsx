import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { GoalForm } from "@/components/goals/goal-form";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { listWinsForLinking } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New goal" };

export default async function NewGoalPage() {
  const user = await requireUser();

  const [cycles, wins] = await Promise.all([
    listReviewCycleOptions(user.id),
    listWinsForLinking(user.id),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New goal"
        description="Name what you're working toward. You can refine it any time."
      />
      <GoalForm cycles={cycles} wins={wins} />
    </div>
  );
}
