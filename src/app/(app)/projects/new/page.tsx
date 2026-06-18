import type { Metadata } from "next";

import { PageHeader } from "@/components/app/page-header";
import { ProjectForm } from "@/components/projects/project-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New project" };

export default async function NewProjectPage() {
  await requireUser();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="New project"
        description="A project groups related wins. You can always add or change this later."
      />
      <ProjectForm />
    </div>
  );
}
