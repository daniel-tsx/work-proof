"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { rubrics, type RubricCompetency } from "@/db/schema";
import { getEntitlements } from "@/lib/billing/queries";
import { emptyToNull } from "@/lib/format";
import { requireUser } from "@/lib/session";
import {
  rubricSchema,
  type RubricCompetencyInput,
  type RubricInput,
} from "@/lib/validators/rubric";

const UPGRADE_ERROR =
  "Custom rubrics are a Pro feature. Upgrade to save and analyze against your own rubric — see Billing.";

/** Guards rubric mutations behind the Pro entitlement (no-op when billing off). */
async function ensureCanUseCustomRubrics(userId: string) {
  const { canUseCustomRubrics } = await getEntitlements(userId);
  if (!canUseCustomRubrics) {
    return { ok: false as const, error: UPGRADE_ERROR, upgrade: true as const };
  }
  return { ok: true as const };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Stabilizes competency keys: keeps supplied keys, derives missing ones, dedupes. */
function toCompetencies(rows: RubricCompetencyInput[]): RubricCompetency[] {
  const used = new Set<string>();
  return rows.map((row, i) => {
    const base = (row.key ?? "").trim() || slugify(row.label) || `competency-${i + 1}`;
    let key = base;
    let n = 2;
    while (used.has(key)) key = `${base}-${n++}`;
    used.add(key);
    return {
      key,
      label: row.label.trim(),
      description: (row.description ?? "").trim(),
    };
  });
}

function toValues(data: RubricInput) {
  return {
    name: data.name.trim(),
    track: data.track,
    targetLevel: data.targetLevel,
    sourceText: emptyToNull(data.sourceText),
    competencies: toCompetencies(data.competencies),
  };
}

export async function createRubric(input: RubricInput) {
  const user = await requireUser();
  const gate = await ensureCanUseCustomRubrics(user.id);
  if (!gate.ok) return gate;

  const data = rubricSchema.parse(input);

  const [row] = await db
    .insert(rubrics)
    .values({ userId: user.id, ...toValues(data) })
    .returning({ id: rubrics.id });

  revalidatePath("/rubrics");
  return { ok: true as const, id: row.id };
}

export async function updateRubric(id: string, input: RubricInput) {
  const user = await requireUser();
  const gate = await ensureCanUseCustomRubrics(user.id);
  if (!gate.ok) return gate;

  const data = rubricSchema.parse(input);

  const [row] = await db
    .update(rubrics)
    .set({ ...toValues(data), updatedAt: new Date() })
    .where(and(eq(rubrics.id, id), eq(rubrics.userId, user.id)))
    .returning({ id: rubrics.id });

  if (!row) return { ok: false as const, error: "Rubric not found." };

  revalidatePath("/rubrics");
  revalidatePath(`/rubrics/${id}`);
  return { ok: true as const, id };
}

export async function deleteRubric(id: string) {
  const user = await requireUser();

  await db
    .delete(rubrics)
    .where(and(eq(rubrics.id, id), eq(rubrics.userId, user.id)));

  revalidatePath("/rubrics");
  return { ok: true as const };
}
