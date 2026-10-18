import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Your name must contain at least 2 characters.")
    .max(80, "Your name must not exceed 80 characters."),

  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address.")
    .max(254, "Email must not exceed 254 characters.")
    .toLowerCase(),

  bio: z
    .string()
    .max(280, "Your bio must not exceed 280 characters."),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;