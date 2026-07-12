import { z } from "zod";

import { LEARNING_SOURCE_TYPE_VALUES } from "@/lib/constants";

const optionalText = z.string().trim().optional().or(z.literal(""));

/**
 * Form-shaped learning-entry schema. The `goalId` select uses the "none"
 * sentinel; the server action converts it to a nullable column. `linkedWinIds`
 * is already an array of win ids (from the win multi-select).
 */
export const learningSchema = z.object({
  title: z.string().trim().min(1, "Give this entry a short title.").max(160),
  // `YYYY-MM-DD` string from the date picker.
  entryDate: z.string().min(1, "When did this happen?"),
  skill: optionalText,
  sourceType: z.enum(LEARNING_SOURCE_TYPE_VALUES),
  summary: z.string().trim().max(2000).optional().or(z.literal("")),
  lesson: z.string().trim().max(2000).optional().or(z.literal("")),
  nextStep: z.string().trim().max(1000).optional().or(z.literal("")),
  linkedWinIds: z
    .array(z.string())
    .max(50, "Link no more than 50 wins to one learning entry."),
  goalId: z.string(),
});

export type LearningInput = z.infer<typeof learningSchema>;
