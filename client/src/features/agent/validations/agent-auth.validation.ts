import { z } from "zod";

export const agentRegisterSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(100, "Name is too long."),
    email: z.string().trim().email("Enter a valid email address.").max(254),
    phone: z.string().trim().max(30, "Phone number is too long.").optional().or(z.literal("")),
    password: z.string().min(8, "Password must contain at least 8 characters.").max(128),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type AgentRegisterFormData = z.infer<typeof agentRegisterSchema>;

export const agentLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export type AgentLoginFormData = z.infer<typeof agentLoginSchema>;
