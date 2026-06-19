import { z } from "zod";

import { CAREER_LEVEL_VALUES, CAREER_TRACK_VALUES } from "@/lib/constants";

/** A single editable competency row. `key` is stabilized server-side. */
export const rubricCompetencySchema = z.object({
  key: z.string().trim().max(80).optional().or(z.literal("")),
  label: z
    .string()
    .trim()
    .min(1, "Give the competency a name.")
    .max(120),
  description: z.string().trim().max(600).optional().or(z.literal("")),
});

export type RubricCompetencyInput = z.infer<typeof rubricCompetencySchema>;

export const rubricSchema = z.object({
  name: z.string().trim().min(1, "Give the rubric a name.").max(120),
  track: z.enum(CAREER_TRACK_VALUES),
  targetLevel: z.enum(CAREER_LEVEL_VALUES),
  sourceText: z.string().trim().max(20000).optional().or(z.literal("")),
  competencies: z
    .array(rubricCompetencySchema)
    .min(1, "Add at least one competency.")
    .max(20, "That's a lot of competencies — keep it under 20."),
});

export type RubricInput = z.infer<typeof rubricSchema>;
