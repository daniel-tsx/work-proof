import { z } from "zod";

import { LEARNING_SOURCE_TYPE_VALUES } from "@/lib/constants";

const optionalId = z.union([
  z.string().uuid(),
  z.literal("none"),
  z.literal(""),
]);

/**
 * Form-shaped learning-entry schema. The `goalId` select uses the "none"
 * sentinel; the server action converts it to a nullable column. `linkedWinIds`
 * is already an array of win ids (from the win multi-select).
 */
export const learningSchema = z.object({
  title: z.string().trim().min(1, "Give this entry a short title.").max(160),
  // `YYYY-MM-DD` string from the date picker.
  entryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  skill: z.string().trim().max(160).optional().or(z.literal("")),
  sourceType: z.enum(LEARNING_SOURCE_TYPE_VALUES),
  summary: z.string().trim().max(2000).optional().or(z.literal("")),
  lesson: z.string().trim().max(2000).optional().or(z.literal("")),
  nextStep: z.string().trim().max(1000).optional().or(z.literal("")),
  linkedWinIds: z
    .array(z.string().uuid())
    .max(50, "Link no more than 50 wins to one learning entry.")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Each linked win must be unique.",
    }),
  goalId: optionalId,
});

export type LearningInput = z.infer<typeof learningSchema>;
