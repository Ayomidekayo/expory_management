import { z } from "zod";

export const createAgentTransitPaymentSchema = z.object({
  amount: z.coerce.number().positive("Payment amount must be greater than zero."),
  paymentType: z.enum(["ADVANCE", "REGULAR"]),
  paymentDate: z.string().min(1).refine((value) => !Number.isNaN(Date.parse(value)), "Invalid payment date.").optional(),
  paymentMethod: z.string().trim().max(100).optional(),
  reference: z.string().trim().max(150).optional(),
  description: z.string().trim().max(500).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export type CreateAgentTransitPaymentDto = z.infer<typeof createAgentTransitPaymentSchema>;
