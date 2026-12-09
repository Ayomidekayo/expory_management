import { z } from "zod";

const optionalText = z.string().trim().max(500).optional().nullable();
const validDate = z.string().min(1).refine(
  (value) => !Number.isNaN(Date.parse(value)),
  "Enter a valid date.",
);

export const createTerminalLoadingSchema = z.object({
  clientId: z.string().trim().min(1).optional().nullable(),
  clientName: optionalText,
  loadingDate: validDate.optional(),
}).superRefine((value, ctx) => {
  if (!value.clientId && !value.clientName?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["clientName"],
      message: "Select an existing client or enter the client name.",
    });
  }
});

export type CreateTerminalLoadingDto = z.infer<typeof createTerminalLoadingSchema>;

export const updateTerminalLoadingSchema = z.object({
  clientId: z.string().trim().min(1).optional().nullable(),
  clientName: optionalText,
  loadingDate: validDate.optional(),
}).refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update.",
});

export type UpdateTerminalLoadingDto = z.infer<typeof updateTerminalLoadingSchema>;

export const terminalLoadingContainerSchema = z.object({
  containerId: z.string().trim().min(1).optional().nullable(),
  containerNumber: optionalText,
  size: z.enum(["FT20", "FT40"]).optional(),
}).superRefine((value, ctx) => {
  if (!value.containerId && !value.size) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["size"],
      message: "Select a container size for a manually entered container.",
    });
  }
});

export const createTerminalLoadingItemSchema = z.object({
  shipmentId: z.string().trim().min(1).optional().nullable(),
  shipmentNumber: optionalText,
  frontPlateNumber: optionalText,
  backPlateNumber: optionalText,
  containers: z.array(terminalLoadingContainerSchema).min(1, "Add at least one container to this truck."),
  remarks: optionalText,
}).superRefine((value, ctx) => {
  if (!value.shipmentId && !value.shipmentNumber?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["shipmentNumber"],
      message: "Select an existing shipment or enter the shipment number manually.",
    });
  }
});

export type CreateTerminalLoadingItemDto = z.infer<typeof createTerminalLoadingItemSchema>;

export const updateTerminalLoadingItemSchema = z.object({
  shipmentId: z.string().trim().min(1).optional().nullable(),
  shipmentNumber: optionalText,
  frontPlateNumber: optionalText,
  backPlateNumber: optionalText,
  containers: z.array(terminalLoadingContainerSchema).min(1).optional(),
  remarks: optionalText,
}).refine((value) => Object.keys(value).length > 0, {
  message: "Provide at least one field to update.",
}).superRefine((value, ctx) => {
  if (value.shipmentId === null && !value.shipmentNumber?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["shipmentNumber"],
      message: "Enter a shipment number when unlinking an existing shipment.",
    });
  }
});

export type UpdateTerminalLoadingItemDto = z.infer<typeof updateTerminalLoadingItemSchema>;

export const updateTerminalLoadingItemStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "LOADING_IN_PROGRESS",
    "PASSED",
    "LOADING_COMPLETED",
  ]),
});

export type UpdateTerminalLoadingItemStatusDto = z.infer<typeof updateTerminalLoadingItemStatusSchema>;
