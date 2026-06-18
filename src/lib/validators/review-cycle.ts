import { z } from "zod";

const optionalText = z.string().trim().optional().or(z.literal(""));

export const reviewCycleSchema = z.object({
  name: z.string().trim().min(1, "Name this review cycle.").max(120),
  startDate: optionalText,
  endDate: optionalText,
  reviewDate: optionalText,
  goal: z.string().trim().max(2000).optional().or(z.literal("")),
  notes: z.string().trim().max(4000).optional().or(z.literal("")),
});

export type ReviewCycleInput = z.infer<typeof reviewCycleSchema>;
