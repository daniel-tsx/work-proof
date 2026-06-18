import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { ReviewCycleForm } from "@/components/review-cycles/review-cycle-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New review cycle" };

export default async function NewReviewCyclePage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New review cycle"
        description="Set the window you're preparing for. You'll link wins to it as you capture them."
      />
      <ReviewCycleForm />
    </div>
  );
}
