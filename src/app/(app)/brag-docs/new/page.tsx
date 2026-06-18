import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { BragDocGenerator } from "@/components/brag-docs/brag-doc-generator";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";
import { listProjectOptions } from "@/lib/queries/projects";
import { getProfile } from "@/lib/queries/profile";
import { listWins } from "@/lib/queries/wins";
import { type WritingTone } from "@/lib/constants";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Generate a brag doc" };

export default async function NewBragDocPage({
  searchParams,
}: {
  searchParams: Promise<{ winIds?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;

  const [wins, projects, profile] = await Promise.all([
    listWins(user.id),
    listProjectOptions(user.id),
    getProfile(user.id),
  ]);

  const preselected = sp.winIds ? sp.winIds.split(",").filter(Boolean) : [];

  return (
    <div>
      <PageHeader
        title="Generate a brag doc"
        description="Pick a format, choose the wins to include, and we'll assemble a draft you can edit, copy, and export."
      />

      {wins.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Sparkles />
            </EmptyMedia>
            <EmptyTitle>Capture a win first</EmptyTitle>
            <EmptyDescription>
              Brag docs are built from your wins. Add a few, then come back to
              generate a draft.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/wins/new" />}>
              <Plus data-icon="inline-start" />
              Capture a win
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <BragDocGenerator
          wins={wins.map((w) => ({
            id: w.id,
            title: w.title,
            winDate: w.winDate,
            impactCategory: w.impactCategory,
            projectId: w.projectId,
            projectName: w.project?.name ?? null,
          }))}
          projects={projects}
          defaultTone={(profile?.preferredTone as WritingTone) ?? "professional"}
          preselected={preselected}
        />
      )}
    </div>
  );
}
