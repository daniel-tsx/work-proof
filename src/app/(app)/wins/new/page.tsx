import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { WinForm } from "@/components/wins/win-form";
import { listProjectOptions } from "@/lib/queries/projects";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New win" };

export default async function NewWinPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string; reviewCycleId?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  const [projects, cycles] = await Promise.all([
    listProjectOptions(user.id),
    listReviewCycleOptions(user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Capture a win"
        description="Capture it before you forget. You can leave fields blank and refine later — the goal is to not lose it."
      />
      <WinForm
        projects={projects}
        cycles={cycles}
        defaults={{
          projectId: sp.projectId,
          reviewCycleId: sp.reviewCycleId,
        }}
      />
    </div>
  );
}
