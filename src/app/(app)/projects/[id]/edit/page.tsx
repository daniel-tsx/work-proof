import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/app/page-header";
import { ProjectForm } from "@/components/projects/project-form";
import { getProject } from "@/lib/queries/projects";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const project = await getProject(id, user.id);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Edit project" description={project.name} />
      <ProjectForm project={project} />
    </div>
  );
}
