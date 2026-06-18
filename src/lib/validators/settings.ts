import { z } from "zod";

import { REMINDER_CADENCE_VALUES, WRITING_TONE_VALUES } from "@/lib/constants";

const optionalText = z.string().trim().optional().or(z.literal(""));

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Your name can't be empty.").max(80),
  role: optionalText,
  company: optionalText,
  preferredTone: z.enum(WRITING_TONE_VALUES),
  captureReminderCadence: z.enum(REMINDER_CADENCE_VALUES),
  // "none" or a review cycle id.
  defaultReviewCycleId: z.string(),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
