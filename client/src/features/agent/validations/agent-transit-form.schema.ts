import { z } from "zod";

const agentTransitCurrencySchema = z.enum([
  "NGN",
  "USD",
  "EUR",
  "GBP",
  "GHS",
  "XOF",
  "XAF",
  "CNY",
  "AED",
  "ZAR",
  "CAD",
  "AUD",
  "JPY",
  "CHF",
  "INR",
  "KES",
  "SAR",
  "CFA",
]);

const requiredPositiveNumber = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) return value;
    const number = Number(value);
    return Number.isNaN(number) ? value : number;
  },
  z.number().finite().positive("Enter a value greater than zero.")
);

/** Validation for each truck or container item. */
export const agentTransitItemFormSchema = z
  .object({
    itemType: z.enum(["TRUCK", "CONTAINER"]),

    containerId: z.string().trim().optional(),
    containerName: z.string().trim().optional(),
    containerNumber: z.string().trim().optional(),
    sealNumber: z.string().trim().optional(),
    containerType: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.enum(["DRY", "REEFER", "OPEN_TOP", "FLAT_RACK", "TANK"]).optional()
    ),
    containerSize: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.enum(["FT20", "FT40", "FT40_HC", "FT45"]).optional()
    ),

    truckName: z.string().trim().optional(),
    frontPlateNumber: z.string().trim().optional(),
    backPlateNumber: z.string().trim().optional(),

    origin: z.string().trim().min(1, "Origin is required."),
    destination: z.string().trim().min(1, "Destination is required."),
    transportMode: z.enum(["ROAD", "SEA", "AIR", "RAIL"]),

    transporter: z.string().trim().optional(),
    transitInvoice: z.string().trim().optional(),
    agentNumber: z.string().trim().optional(),
    goodsName: z.string().trim().min(1, "Goods name is required."),
    goodsDescription: z.string().trim().optional(),

    quantity: requiredPositiveNumber,
    unitPrice: requiredPositiveNumber,
    currency: agentTransitCurrencySchema,
  })
  .superRefine((item, ctx) => {
    if (
      item.itemType === "CONTAINER" &&
      !item.containerId &&
      !item.containerNumber?.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["containerNumber"],
        message: "Enter a container number.",
      });
    }

    if (item.itemType === "TRUCK") {
      if (!item.frontPlateNumber?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["frontPlateNumber"],
          message: "Front plate number is required.",
        });
      }
      if (!item.backPlateNumber?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["backPlateNumber"],
          message: "Back plate number is required.",
        });
      }
    }
  });

/** Fields belonging to the parent transit record. */
export const agentTransitFormSchema = z.object({
  ownerName: z.string().trim().min(1, "Owner name is required."),
  transitDate: z.string().min(1, "Transit date is required."),
  agentId: z.string().trim().optional(),
  items: z
    .array(agentTransitItemFormSchema)
    .min(1, "Add at least one truck or container item.")
    .max(100, "You can add up to 100 items."),
});

export type AgentTransitFormValues = z.infer<typeof agentTransitFormSchema>;
export type AgentTransitItemFormValues = z.infer<typeof agentTransitItemFormSchema>;
