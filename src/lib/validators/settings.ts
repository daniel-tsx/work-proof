import { z } from "zod";

import { REMINDER_CADENCE_VALUES, WRITING_TONE_VALUES } from "@/lib/constants";

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Your name can't be empty.").max(80),
  role: z.string().trim().max(160).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  preferredTone: z.enum(WRITING_TONE_VALUES),
  captureReminderCadence: z.enum(REMINDER_CADENCE_VALUES),
  // "none" or a review cycle id.
  defaultReviewCycleId: z.union([
    z.string().uuid(),
    z.literal("none"),
    z.literal(""),
  ]),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
