import { z } from "zod";

import { PROJECT_STATUS_VALUES } from "@/lib/constants";

const optionalText = z.string().trim().optional().or(z.literal(""));

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Give the project a name.").max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  role: optionalText,
  status: z.enum(PROJECT_STATUS_VALUES),
  // `YYYY-MM-DD` strings from <input type="date"> (or empty).
  startDate: optionalText,
  endDate: optionalText,
  // Comma/newline-separated in the form; split into an array in the action.
  tags: optionalText,
});

export type ProjectInput = z.infer<typeof projectSchema>;
