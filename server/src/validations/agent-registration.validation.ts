import { z } from "zod";

/**
 * Public Agent registration payload.
 *
 * Deliberately does not contain `role`, `permissions`, `isActive`, or user IDs.
 * `.strict()` rejects unexpected properties instead of silently trusting them.
 */
export const registerAgentSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must contain at least 2 characters.").max(100),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password is too long.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/[0-9]/, "Password must contain a number."),
    phone: z.string().trim().max(30, "Phone number is too long.").optional(),
  })
  .strict();

export type RegisterAgentDto = z.infer<typeof registerAgentSchema>;
