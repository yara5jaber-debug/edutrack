import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Your name must contain at least 2 characters.")
    .max(80, "Your name must not exceed 80 characters."),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;