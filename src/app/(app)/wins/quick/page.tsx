import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { QuickCapture } from "@/components/wins/quick-capture";
import { listProjectOptions } from "@/lib/queries/projects";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Quick capture" };

export default async function QuickCapturePage() {
  const user = await requireUser();

  const [projects, cycles] = await Promise.all([
    listProjectOptions(user.id),
    listReviewCycleOptions(user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Quick capture"
        description="Drop a note about what you cooked and get a structured win in seconds. You review every field before it's saved."
      />
      <QuickCapture projects={projects} cycles={cycles} />
    </div>
  );
}
