import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { ConfirmDelete } from "@/components/app/confirm-delete";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { WinListItem } from "@/components/wins/win-list-item";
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
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";
import { deleteProject } from "@/lib/actions/projects";
import { formatDate } from "@/lib/format";
import { getProject } from "@/lib/queries/projects";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const project = await getProject(id, user.id);
  if (!project) notFound();

  return (
    <div>
      <PageHeader title={project.name}>
        <Button variant="outline" render={<Link href={`/projects/${id}/edit`} />}>
          <Pencil data-icon="inline-start" />
          Edit
        </Button>
        <ConfirmDelete
          action={deleteProject.bind(null, id)}
          title="Delete this project?"
          description="The project will be removed. Its wins are kept, but unlinked from this project."
          successMessage="Project deleted."
          redirectTo="/projects"
        />
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div className="flex flex-col gap-1.5">
                <CardTitle>Wins in this project</CardTitle>
                <CardDescription>
                  {project.wins.length} captured
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href={`/wins/new?projectId=${id}`} />}
              >
                <Plus data-icon="inline-start" />
                Add win
              </Button>
            </CardHeader>
            <CardContent>
              {project.wins.length > 0 ? (
                <ul className="flex flex-col">
                  {project.wins.map((win, i) => (
                    <li key={win.id}>
                      {i > 0 && <Separator />}
                      <WinListItem win={win} />
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty className="border-0 py-6">
                  <EmptyHeader>
                    <EmptyTitle>No wins linked yet</EmptyTitle>
                    <EmptyDescription>
                      Capture a win and tag it with this project to start
                      building the story.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status</span>
                <ProjectStatusBadge status={project.status} />
              </div>
              {project.role && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">Role</span>
                  <span className="text-right">{project.role}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Started</span>
                <span>{formatDate(project.startDate)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Ended</span>
                <span>{formatDate(project.endDate)}</span>
              </div>
              {project.description && (
                <>
                  <Separator />
                  <p className="text-muted-foreground">{project.description}</p>
                </>
              )}
              {project.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
