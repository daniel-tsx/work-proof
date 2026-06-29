import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { LearningForm } from "@/components/learning/learning-form";
import { listGoalOptions } from "@/lib/queries/goals";
import { listWinsForLinking } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New learning entry" };

export default async function NewLearningPage() {
  const user = await requireUser();

  const [goals, wins] = await Promise.all([
    listGoalOptions(user.id),
    listWinsForLinking(user.id),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New learning entry"
        description="Capture something you learned and the skill it grew."
      />
      <LearningForm
        goals={goals.map((g) => ({ id: g.id, name: g.title }))}
        wins={wins}
      />
    </div>
  );
}
