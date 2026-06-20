import { z } from "zod";

const optionalText = z.string().trim().optional().or(z.literal(""));

export const adminUpdateUserSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().min(1, "Name can't be empty.").max(80),
  role: optionalText,
});

export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserSchema>;
