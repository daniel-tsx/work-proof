import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Target } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ReadinessTool } from "@/components/prep/readiness-tool";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { getEntitlements } from "@/lib/billing/queries";
import { getReviewCycleScope } from "@/lib/queries/review-cycles";
import { listRubricOptions } from "@/lib/queries/rubrics";
import { listWins } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Promotion prep" };

export default async function PrepPage({
  searchParams,
}: {
  searchParams: Promise<{
    rubric?: string;
    from?: string;
    to?: string;
    cycle?: string;
  }>;
}) {
  const user = await requireUser();
  const [wins, rubrics, { canUseCustomRubrics }, sp] = await Promise.all([
    listWins(user.id),
    listRubricOptions(user.id),
    getEntitlements(user.id),
    searchParams,
  ]);

  // Owner-scoped: a foreign/unknown cycle id resolves to null (no scope).
  const cycle = sp.cycle
    ? await getReviewCycleScope(sp.cycle, user.id)
    : null;

  return (
    <div>
      <PageHeader
        eyebrow="Promotion"
        title="Promotion prep"
        description="See how your captured wins map onto the competencies a promotion case needs — and what evidence is still missing."
      />

      {wins.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Target />
            </EmptyMedia>
            <EmptyTitle>Capture wins first</EmptyTitle>
            <EmptyDescription>
              Readiness analysis maps your wins onto promotion competencies. Add a
              few wins, then come back to see where you stand.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/wins/quick" />}>
              <Plus data-icon="inline-start" />
              Capture a win
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ReadinessTool
          rubrics={rubrics}
          canUseCustomRubrics={canUseCustomRubrics}
          initialRubricId={sp.rubric ?? ""}
          initialFrom={sp.from ?? ""}
          initialTo={sp.to ?? ""}
          cycleScope={
            cycle
              ? {
                  id: cycle.id,
                  name: cycle.name,
                  from: cycle.startDate ?? "",
                  to: cycle.endDate ?? "",
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
