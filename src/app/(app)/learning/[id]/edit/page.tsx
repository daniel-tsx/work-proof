import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { LearningForm } from "@/components/learning/learning-form";
import { listGoalOptions } from "@/lib/queries/goals";
import { getLearningEntry } from "@/lib/queries/learning";
import { listWinsForLinking } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit learning entry" };

export default async function EditLearningPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [entry, goals, wins] = await Promise.all([
    getLearningEntry(id, user.id),
    listGoalOptions(user.id),
    listWinsForLinking(user.id),
  ]);
  if (!entry) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit learning entry" description={entry.title} />
      <LearningForm
        entry={entry}
        goals={goals.map((g) => ({ id: g.id, name: g.title }))}
        wins={wins}
      />
    </div>
  );
}
