import { z } from "zod";

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name cannot exceed 80 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password cannot exceed 128 characters.")
    .refine(
      (val) => /[a-zA-Z]/.test(val),
      "Password must contain at least one letter."
    )
    .refine(
      (val) => /[0-9]/.test(val),
      "Password must contain at least one number."
    ),
  terms: z
    .boolean()
    .refine((val) => val === true, "You must accept the terms to continue."),
});

