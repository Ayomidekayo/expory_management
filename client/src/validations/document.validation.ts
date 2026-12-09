
import { z } from "zod";
import { DocumentType } from "../types/enums";

export const createDocumentSchema = z.object({
  // Actual document classification.
  type: z.nativeEnum(DocumentType),

  // Record to which the document will be attached.
  attachTo: z.enum([
    "SHIPMENT",
    "ALLOCATION",
    "CONTAINER",
    "PACKING_LIST",
    "TRANSIT",
    "INVOICE",
    "EXPORTER",
    "CLIENT",
    "CONSIGNEE",

    // Operational records.
    "TRANSPORT",
    "TRANSPORTER",
    "GATE",
    "TRANSIT_MOVEMENT",

    // Agent Transit records.
    "AGENT_TRANSIT",
    "AGENT_TRANSIT_ITEM",
    "GATE_MOVEMENT",
    "terminalLoadingId",
    "terminalLoadingItemId"
  ]),

  // Existing relationship IDs.
  clientId: z.string().optional(),
  exporterId: z.string().optional(),
  consigneeId: z.string().optional(),

  shipmentId: z.string().optional(),
  allocationId: z.string().optional(),
  containerId: z.string().optional(),
  packingListId: z.string().optional(),
  invoiceId: z.string().optional(),
  transitId: z.string().optional(),

  // Operational relationship IDs.
  transportId: z.string().optional(),
  transporterId: z.string().optional(),
  gateId: z.string().optional(),
  transitMovementId: z.string().optional(),

  // Agent Transit relationship IDs.
  agentTransitId: z.string().optional(),
  agentTransitItemId: z.string().optional(),

  terminalLoadingId: z.string().optional(),
  terminalLoadingItemId: z.string().optional(),

  remarks: z.string().optional(),

  file: z.instanceof(File, {
    message: "Please select a file.",
  }),
});

export type CreateDocumentInput = z.infer<
  typeof createDocumentSchema
>;

export const updateDocumentSchema =
  createDocumentSchema.partial();

export type UpdateDocumentInput = z.infer<
  typeof updateDocumentSchema
>;
