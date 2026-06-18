import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { ReviewCycleForm } from "@/components/review-cycles/review-cycle-form";
import { getReviewCycle } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit review cycle" };

export default async function EditReviewCyclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const cycle = await getReviewCycle(id, user.id);
  if (!cycle) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit review cycle" description={cycle.name} />
      <ReviewCycleForm cycle={cycle} />
    </div>
  );
}
