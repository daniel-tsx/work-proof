import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";
import { format, subDays } from "date-fns";

import { PageHeader } from "@/components/app/page-header";
import { ReflectionTool } from "@/components/reflect/reflection-tool";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { type WritingTone } from "@/lib/constants";
import { today } from "@/lib/format";
import { getProfile } from "@/lib/queries/profile";
import { listWins } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Weekly reflection" };

export default async function ReflectPage() {
  const user = await requireUser();

  const now = new Date();
  const thirtyDaysAgo = format(subDays(now, 30), "yyyy-MM-dd");
  const sevenDaysAgo = format(subDays(now, 7), "yyyy-MM-dd");

  const [rows, profile] = await Promise.all([
    listWins(user.id, { from: thirtyDaysAgo }),
    getProfile(user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="This week"
        title="Weekly reflection"
        description="A calm look back at recent wins — and a one-click manager update built from them."
      />

      {rows.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Sparkles />
            </EmptyMedia>
            <EmptyTitle>No recent wins</EmptyTitle>
            <EmptyDescription>
              Nothing captured in the last 30 days. Add a win and your reflection
              will fill in here.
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
        <ReflectionTool
          wins={rows.map((w) => ({
            id: w.id,
            title: w.title,
            winDate: w.winDate,
            impactCategory: w.impactCategory,
            projectName: w.project?.name ?? null,
          }))}
          sevenDaysAgo={sevenDaysAgo}
          thirtyDaysAgo={thirtyDaysAgo}
          today={today()}
          defaultTone={(profile?.preferredTone as WritingTone) ?? "professional"}
        />
      )}
    </div>
  );
}
