import { z } from "zod";

import { CAREER_LEVEL_VALUES, CAREER_TRACK_VALUES } from "@/lib/constants";

const optionalText = z.string().optional().or(z.literal(""));

/**
 * The promotion-prep form: target track + level, optional date scope, and an
 * optional custom rubric id. When `rubricId` is set, the analysis uses that
 * rubric's competencies + target instead of the default framework. When
 * `reviewCycleId` is set, the analysis is scoped to that cycle's linked wins
 * (rather than a date range).
 */
export const readinessSchema = z.object({
  track: z.enum(CAREER_TRACK_VALUES),
  level: z.enum(CAREER_LEVEL_VALUES),
  from: optionalText,
  to: optionalText,
  rubricId: z.string().uuid().optional().or(z.literal("")),
  reviewCycleId: z.string().uuid().optional().or(z.literal("")),
});

export type ReadinessFormInput = z.infer<typeof readinessSchema>;

/** Persisting a readiness report as a saved document. */
export const saveReadinessSchema = z.object({
  title: z.string().trim().min(1, "Give the report a title.").max(160),
  content: z.string().min(1).max(100_000),
  dateRangeStart: optionalText,
  dateRangeEnd: optionalText,
  selectedWinIds: z
    .array(z.string().uuid())
    .max(100)
    .refine((ids) => new Set(ids).size === ids.length)
    .default([]),
});

export type SaveReadinessInput = z.infer<typeof saveReadinessSchema>;
