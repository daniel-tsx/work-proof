import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { BackfillTool } from "@/components/wins/backfill-tool";
import { today } from "@/lib/format";
import {
  listReviewCycleOptions,
  listReviewCycles,
} from "@/lib/queries/review-cycles";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Catch up your archive" };

export default async function BackfillPage() {
  const user = await requireUser();

  const [cycles, allCycles] = await Promise.all([
    listReviewCycleOptions(user.id),
    listReviewCycles(user.id),
  ]);

  // Prefill the period: since the most recent review, else start of this year.
  const latest = allCycles[0];
  const from = latest?.endDate ?? `${new Date().getFullYear()}-01-01`;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="First run"
        title="Catch up your archive"
        description="New here, or have months of work to log? Write down everything you remember accomplishing and we'll turn it into structured wins you can review before saving — nothing invented, nothing saved until you say so."
      />
      <BackfillTool cycles={cycles} defaultPeriod={{ from, to: today() }} />
    </div>
  );
}
