import { z } from "zod";

export const terminalLoadingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  clientId: z.string().trim().optional(),
  isClosed: z.enum(["true", "false"]).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z.enum(["loadingDate", "createdAt", "updatedAt"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
}).superRefine((value, ctx) => {
  if (value.fromDate && Number.isNaN(Date.parse(value.fromDate))) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["fromDate"], message: "Invalid start date." });
  }
  if (value.toDate && Number.isNaN(Date.parse(value.toDate))) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["toDate"], message: "Invalid end date." });
  }
});

export type TerminalLoadingQuery = z.infer<typeof terminalLoadingQuerySchema>;

export const optionQuerySchema = z.object({
  search: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type OptionQuery = z.infer<typeof optionQuerySchema>;
