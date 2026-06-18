"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import type { Project } from "@/db/schema";
import { createProject, updateProject } from "@/lib/actions/projects";
import { PROJECT_STATUSES } from "@/lib/constants";
import { joinList } from "@/lib/format";
import { projectSchema, type ProjectInput } from "@/lib/validators/project";
import { FormSelect } from "@/components/app/form-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ProjectForm({ project }: { project?: Project }) {
  const router = useRouter();
  const isEdit = Boolean(project);

  const form = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
      role: project?.role ?? "",
      status: (project?.status as ProjectInput["status"]) ?? "active",
      startDate: project?.startDate ?? "",
      endDate: project?.endDate ?? "",
      tags: joinList(project?.tags),
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  async function onSubmit(values: ProjectInput) {
    const res = project
      ? await updateProject(project.id, values)
      : await createProject(values);

    if (!res.ok) {
      toast.error("Could not save the project. Please try again.");
      return;
    }

    toast.success(isEdit ? "Project updated." : "Project created.");
    router.push(`/projects/${res.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Project name</FieldLabel>
              <Input
                id="name"
                placeholder="Checkout revamp"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={errors.name ? [errors.name] : undefined} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormSelect
                control={control}
                name="status"
                label="Status"
                options={PROJECT_STATUSES}
              />
              <Field>
                <FieldLabel htmlFor="role">Your role</FieldLabel>
                <Input
                  id="role"
                  placeholder="Lead engineer"
                  {...register("role")}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                rows={3}
                placeholder="What is this project, and what were you responsible for?"
                {...register("description")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="startDate">Start date</FieldLabel>
                <Input id="startDate" type="date" {...register("startDate")} />
              </Field>
              <Field>
                <FieldLabel htmlFor="endDate">End date</FieldLabel>
                <Input id="endDate" type="date" {...register("endDate")} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="tags">Tags</FieldLabel>
              <Input
                id="tags"
                placeholder="backend, payments, q2"
                {...register("tags")}
              />
              <FieldDescription>
                Separate tags with commas. Useful for grouping related work.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          render={
            <Link href={project ? `/projects/${project.id}` : "/projects"} />
          }
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          )}
          {isEdit ? "Save changes" : "Create project"}
        </Button>
      </div>
    </form>
  );
}
