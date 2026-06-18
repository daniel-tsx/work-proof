import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { WinForm } from "@/components/wins/win-form";
import { listProjectOptions } from "@/lib/queries/projects";
import { listReviewCycleOptions } from "@/lib/queries/review-cycles";
import { getWin } from "@/lib/queries/wins";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit win" };

export default async function EditWinPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [win, projects, cycles] = await Promise.all([
    getWin(id, user.id),
    listProjectOptions(user.id),
    listReviewCycleOptions(user.id),
  ]);

  if (!win) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Edit win" description={win.title} />
      <WinForm win={win} projects={projects} cycles={cycles} />
    </div>
  );
}
