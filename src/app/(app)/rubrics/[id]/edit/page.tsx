import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { ProUpgradeCard } from "@/components/billing/pro-upgrade-card";
import { RubricForm } from "@/components/rubrics/rubric-form";
import { getEntitlements } from "@/lib/billing/queries";
import { getRubric } from "@/lib/queries/rubrics";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit rubric" };

export default async function EditRubricPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const [rubric, { canUseCustomRubrics }] = await Promise.all([
    getRubric(id, user.id),
    getEntitlements(user.id),
  ]);
  if (!rubric) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Promotion"
        title="Edit rubric"
        description="Update the competencies and target for this rubric."
      />
      {canUseCustomRubrics ? (
        <RubricForm rubric={rubric} />
      ) : (
        <ProUpgradeCard
          title="Custom rubrics are a Pro feature"
          description="Editing custom rubrics requires Pro. Upgrade to keep tailoring your readiness analysis to your company's rubric."
        />
      )}
    </div>
  );
}
