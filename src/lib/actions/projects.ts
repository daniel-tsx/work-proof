"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { projects } from "@/db/schema";
import { emptyToNull, parseList } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { requireUser } from "@/lib/session";
import { projectSchema, type ProjectInput } from "@/lib/validators/project";

function toValues(data: ProjectInput) {
  return {
    name: data.name.trim(),
    description: emptyToNull(data.description),
    role: emptyToNull(data.role),
    status: data.status,
    startDate: emptyToNull(data.startDate),
    endDate: emptyToNull(data.endDate),
    tags: parseList(data.tags),
  };
}

export async function createProject(input: ProjectInput) {
  const user = await requireUser();
  const data = projectSchema.parse(input);

  const [row] = await db
    .insert(projects)
    .values({ userId: user.id, ...toValues(data) })
    .returning({ id: projects.id });

  captureServer(ANALYTICS_EVENTS.projectCreated, user.id);

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true as const, id: row.id };
}

export async function updateProject(id: string, input: ProjectInput) {
  const user = await requireUser();
  const data = projectSchema.parse(input);

  const [row] = await db
    .update(projects)
    .set({ ...toValues(data), updatedAt: new Date() })
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
    .returning({ id: projects.id });

  if (!row) return { ok: false as const, error: "Project not found." };

  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  return { ok: true as const, id };
}

export async function deleteProject(id: string) {
  const user = await requireUser();

  await db
    .delete(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)));

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { ok: true as const };
}
