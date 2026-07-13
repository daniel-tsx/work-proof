import { z } from "zod";

import { DOC_FORMAT_VALUES, WRITING_TONE_VALUES } from "@/lib/constants";

const optionalText = z.string().optional().or(z.literal(""));

export const createDocSchema = z.object({
  origin: z.enum(["brag-doc", "reflection"]),
  title: z.string().trim().min(1, "Give the document a title.").max(160),
  format: z.enum(DOC_FORMAT_VALUES),
  tone: z.enum(WRITING_TONE_VALUES),
  selectedWinIds: z
    .array(z.string().uuid())
    .min(1, "Select at least one win to include.")
    .max(50, "Select no more than 50 wins for one document.")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Each selected win must be unique.",
    }),
  dateRangeStart: optionalText,
  dateRangeEnd: optionalText,
});

export const updateDocSchema = z.object({
  title: z.string().trim().min(1, "Give the document a title.").max(160),
  content: z.string().max(100_000, "Keep this document under 100,000 characters."),
});

export type CreateDocInput = z.infer<typeof createDocSchema>;
export type UpdateDocInput = z.infer<typeof updateDocSchema>;
