import { z } from "zod";

import { goalSchema } from "@/lib/validators/goal";
import { learningSchema } from "@/lib/validators/learning";
import { winSchema } from "@/lib/validators/win";

/** Freeform notes for Universal Capture (AI/heuristic sorts into typed drafts). */
export const captureSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Paste or write a note to sort.")
    .max(20000),
});

export type CaptureInput = z.infer<typeof captureSchema>;

/**
 * Saving a reviewed batch of capture drafts. Each group reuses its entity's
 * form schema, so saving goes through the same validation as a normal create.
 * At least one item across the three groups is required.
 */
export const saveCaptureSchema = z
  .object({
    wins: z.array(winSchema).max(15),
    goals: z.array(goalSchema).max(15),
    learnings: z.array(learningSchema).max(15),
  })
  .refine((d) => d.wins.length + d.goals.length + d.learnings.length > 0, {
    message: "Select at least one item to save.",
  })
  .refine((d) => d.wins.length + d.goals.length + d.learnings.length <= 15, {
    message: "Save no more than 15 capture items at once.",
  });

export type SaveCaptureInput = z.infer<typeof saveCaptureSchema>;
