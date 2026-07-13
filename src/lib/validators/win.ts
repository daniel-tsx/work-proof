import { z } from "zod";

import { IMPACT_CATEGORY_VALUES } from "@/lib/constants";

const optionalText = z.string().trim().max(4000).optional().or(z.literal(""));
const optionalId = z.union([
  z.string().uuid(),
  z.literal("none"),
  z.literal(""),
]);

/**
 * Form-shaped win schema. Selects use string sentinels ("none") and the
 * strength picker uses a string ("" | "1".."5"); the server action converts
 * these to nullable columns. Arrays (skills/people/evidence) arrive as
 * comma/newline-separated strings.
 */
export const winSchema = z.object({
  title: z.string().trim().min(1, "Give this win a short title.").max(160),
  winDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  projectId: optionalId,
  reviewCycleId: optionalId,
  roleContext: optionalText,
  situation: optionalText,
  action: optionalText,
  result: optionalText,
  impactSummary: z.string().trim().max(280).optional().or(z.literal("")),
  impactCategory: z.enum(IMPACT_CATEGORY_VALUES),
  impactMetric: optionalText,
  skills: optionalText,
  peopleInvolved: optionalText,
  evidenceLinks: optionalText,
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
  isPrivate: z.boolean(),
  strengthScore: z.string().refine(
    (value) => ["none", "", "1", "2", "3", "4", "5"].includes(value),
    "Choose a valid evidence score.",
  ),
});

export type WinInput = z.infer<typeof winSchema>;

/** Freeform text for Quick Capture (AI/heuristic win drafting). */
export const quickCaptureSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Paste or write a note to draft from.")
    .max(4000),
});

export type QuickCaptureInput = z.infer<typeof quickCaptureSchema>;

/** Freeform period recap for backfill (AI/heuristic splits it into many wins). */
export const backfillSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Write or paste a recap to draft from.")
    .max(20000),
});

export type BackfillInput = z.infer<typeof backfillSchema>;

/** Saving a batch of reviewed backfill drafts. Each reuses the per-win schema. */
export const bulkCreateWinsSchema = z.object({
  wins: z.array(winSchema).min(1, "Select at least one win to save.").max(50),
});

export type BulkCreateWinsInput = z.infer<typeof bulkCreateWinsSchema>;

/** Fields the AI coach can write back to a win (each optional). */
export const applySuggestionSchema = z.object({
  impactSummary: z.string().trim().max(280).optional(),
  situation: z.string().trim().max(4000).optional(),
  action: z.string().trim().max(4000).optional(),
  result: z.string().trim().max(4000).optional(),
});

export type ApplySuggestionInput = z.infer<typeof applySuggestionSchema>;
