import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { ProUpgradeCard } from "@/components/billing/pro-upgrade-card";
import { RubricForm } from "@/components/rubrics/rubric-form";
import { getEntitlements } from "@/lib/billing/queries";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New rubric" };

export default async function NewRubricPage() {
  const user = await requireUser();
  const { canUseCustomRubrics } = await getEntitlements(user.id);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Promotion"
        title="New rubric"
        description="Capture your company's competency framework for a target level."
      />
      {canUseCustomRubrics ? (
        <RubricForm />
      ) : (
        <ProUpgradeCard
          title="Custom rubrics are a Pro feature"
          description="Upgrade to save your own company rubrics and run readiness analysis against them. Cookd's default rubric stays free."
        />
      )}
    </div>
  );
}
