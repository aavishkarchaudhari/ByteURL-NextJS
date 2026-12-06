import { z } from "zod";

export const signupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email address."),
  password: z
    .string()
    .min(10, "Password must be at least 10 characters.")
    .max(128, "Password cannot exceed 128 characters."),
  terms: z
    .boolean()
    .refine((val) => val === true, "You must accept the terms to continue."),
});
