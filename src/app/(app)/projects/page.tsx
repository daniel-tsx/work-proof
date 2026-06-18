import type { Metadata } from "next";
import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { listProjects } from "@/lib/queries/projects";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await listProjects(user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Organize"
        title="Projects"
        description="Group related wins so your impact reads as a coherent story."
      >
        <Button render={<Link href="/projects/new" />}>
          <Plus data-icon="inline-start" />
          New project
        </Button>
      </PageHeader>

      {projects.length === 0 ? (
        <Empty className="rounded-xl border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderKanban />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Projects are an optional way to organize wins — for example a
              product launch, a client engagement, or an internal initiative.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/projects/new" />}>
              <Plus data-icon="inline-start" />
              Create your first project
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card
              key={project.id}
              className="transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brass/30"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="leading-snug">
                    <Link
                      href={`/projects/${project.id}`}
                      className="hover:text-primary"
                    >
                      {project.name}
                    </Link>
                  </CardTitle>
                  <ProjectStatusBadge status={project.status} />
                </div>
                {project.role && (
                  <CardDescription>{project.role}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                {project.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline">
                    {project.winCount} win{project.winCount === 1 ? "" : "s"}
                  </Badge>
                  {project.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
