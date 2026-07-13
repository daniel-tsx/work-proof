"use server";

import { revalidatePath } from "next/cache";
import { and, desc, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import { generatedDocs, profiles, wins } from "@/db/schema";
import { aiEventProperties, generateBragDoc, type WinForDoc } from "@/lib/ai";
import { aiQuotaError, consumeAiCredit } from "@/lib/billing/usage";
import { emptyToNull } from "@/lib/format";
import { ANALYTICS_EVENTS } from "@/lib/observability/events";
import { captureServer } from "@/lib/observability/posthog-server";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";
import {
  createDocSchema,
  updateDocSchema,
  type CreateDocInput,
  type UpdateDocInput,
} from "@/lib/validators/generated-doc";

export async function createGeneratedDoc(input: CreateDocInput) {
  const user = await requireUser();
  const data = createDocSchema.parse(input);

  // Only ever read the requesting user's own wins.
  const rows = await db.query.wins.findMany({
    where: and(
      eq(wins.userId, user.id),
      inArray(wins.id, data.selectedWinIds),
    ),
    orderBy: [desc(wins.winDate), desc(wins.createdAt)],
    with: { project: { columns: { name: true } } },
  });

  if (rows.length !== data.selectedWinIds.length) {
    return {
      ok: false as const,
      error: "One or more selected wins were not found.",
    };
  }

  const burst = await checkAiRateLimit(user.id);
  if (!burst.ok) return { ok: false as const, error: burst.error };

  const quota = await consumeAiCredit(user.id);
  if (!quota.ok) return { ok: false as const, error: aiQuotaError(quota) };

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, user.id),
  });

  const winsForDoc: WinForDoc[] = rows.map((w) => ({
    id: w.id,
    title: w.title,
    winDate: w.winDate,
    impactCategory: w.impactCategory,
    impactSummary: w.impactSummary,
    situation: w.situation,
    action: w.action,
    result: w.result,
    impactMetric: w.impactMetric,
    skills: w.skills,
    peopleInvolved: w.peopleInvolved,
    evidenceLinks: w.evidenceLinks,
    projectName: w.project?.name ?? null,
  }));

  const { content, source, metadata } = await generateBragDoc({
    format: data.format,
    tone: data.tone,
    title: data.title,
    author: {
      name: user.name,
      role: profile?.role ?? null,
      company: profile?.company ?? null,
    },
    dateRange: { from: data.dateRangeStart, to: data.dateRangeEnd },
    wins: winsForDoc,
  });

  const [row] = await db
    .insert(generatedDocs)
    .values({
      userId: user.id,
      title: data.title,
      format: data.format,
      content,
      selectedWinIds: rows.map((win) => win.id),
      dateRangeStart: emptyToNull(data.dateRangeStart),
      dateRangeEnd: emptyToNull(data.dateRangeEnd),
    })
    .returning({ id: generatedDocs.id });

  captureServer(
    data.origin === "reflection"
      ? ANALYTICS_EVENTS.reflectionGenerated
      : ANALYTICS_EVENTS.bragDocGenerated,
    user.id,
    {
      format: data.format,
      source,
      ...aiEventProperties(metadata),
    },
  );

  revalidatePath("/brag-docs");
  return { ok: true as const, id: row.id, source };
}

export async function updateGeneratedDoc(id: string, input: UpdateDocInput) {
  const user = await requireUser();
  const data = updateDocSchema.parse(input);

  await db
    .update(generatedDocs)
    .set({ title: data.title, content: data.content, updatedAt: new Date() })
    .where(and(eq(generatedDocs.id, id), eq(generatedDocs.userId, user.id)));

  revalidatePath("/brag-docs");
  revalidatePath(`/brag-docs/${id}`);
  return { ok: true as const, id };
}

export async function deleteGeneratedDoc(id: string) {
  const user = await requireUser();

  await db
    .delete(generatedDocs)
    .where(and(eq(generatedDocs.id, id), eq(generatedDocs.userId, user.id)));

  revalidatePath("/brag-docs");
  return { ok: true as const };
}
