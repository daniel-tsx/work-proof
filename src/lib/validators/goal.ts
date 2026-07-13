import { z } from "zod";

import { GOAL_CONFIDENCE_VALUES, GOAL_STATUS_VALUES } from "@/lib/constants";

const optionalText = z.string().trim().optional().or(z.literal(""));
const optionalId = z.union([
  z.string().uuid(),
  z.literal("none"),
  z.literal(""),
]);

/**
 * Form-shaped goal schema. Selects use the "none" sentinel (review cycle); the
 * server action converts these to nullable columns. `skills` arrives as a
 * comma/newline-separated string; `linkedWinIds` is already an array of win ids
 * (from the win multi-select).
 */
export const goalSchema = z.object({
  title: z.string().trim().min(1, "Give this goal a short title.").max(160),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  status: z.enum(GOAL_STATUS_VALUES),
  confidence: z.enum(GOAL_CONFIDENCE_VALUES),
  // `YYYY-MM-DD` string from the date picker (or empty).
  targetDate: optionalText,
  successMetric: z.string().trim().max(280).optional().or(z.literal("")),
  reviewCycleId: optionalId,
  linkedWinIds: z
    .array(z.string().uuid())
    .max(50, "Link no more than 50 wins to one goal.")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Each linked win must be unique.",
    }),
  skills: z.string().trim().max(1000).optional().or(z.literal("")),
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
});

export type GoalInput = z.infer<typeof goalSchema>;
