
import { z } from "zod";
import { DocumentType } from "../generated";

/*
=====================================
Helpers
=====================================
*/

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional()
);

/*
=====================================
Base Schema
=====================================
*/

const documentSchema = z.object({
  type: z.nativeEnum(DocumentType),
  remarks: optionalString,

  allocationId: optionalString,
  shipmentId: optionalString,
  containerId: optionalString,
  packingListId: optionalString,
  invoiceId: optionalString,
  transitId: optionalString,
  exporterId: optionalString,
  clientId: optionalString,
  consigneeId: optionalString,

  // Operational document owners.
  transportId: optionalString,
  transporterId: optionalString,
  transitMovementId: optionalString,
    gateMovementId: optionalString,
  // Agent Transit document owners.
  agentTransitId: optionalString,
  agentTransitItemId: optionalString,
  terminalLoadingId: optionalString,
  terminalLoadingItemId: optionalString,
  file: z.instanceof(File),
});

type DocumentOwnerIds = {
  allocationId?: string;
  shipmentId?: string;
  containerId?: string;
  packingListId?: string;
  invoiceId?: string;
  transitId?: string;
  exporterId?: string;
  clientId?: string;
  consigneeId?: string;
  transportId?: string;
  transporterId?: string;
  transitMovementId?: string;
  gateMovementId?: string;
  terminalLoadingId?: string;
  terminalLoadingItemId?: string;
  agentTransitId?: string;
  agentTransitItemId?: string;
};

function getParentIds(data: DocumentOwnerIds) {
  return [
    data.allocationId,
    data.shipmentId,
    data.containerId,
    data.packingListId,
    data.invoiceId,
    data.transitId,
    data.exporterId,
    data.clientId,
    data.consigneeId,
    data.transportId,
    data.transporterId,
    data.transitMovementId,
    data.gateMovementId,
    data.terminalLoadingId,
    data.terminalLoadingItemId,
    data.agentTransitId,
    data.agentTransitItemId,
  ].filter((id): id is string => Boolean(id));
}

/*
=====================================
Create
=====================================
*/

export const createDocumentSchema = documentSchema.superRefine((data, ctx) => {
  const parentIds = getParentIds(data);

  if (parentIds.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message:
        "A document must belong to exactly one record (Allocation, Shipment, Container, Packing List, Invoice, Transit, Client, Exporter, Consignee, Transport, Transporter, or Transit Movement).",
      path: ["allocationId"],
    });
  }

  if (parentIds.length > 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "A document can belong to only one record.",
      path: ["allocationId"],
    });
  }
});

/*
=====================================
Update
=====================================
*/

export const updateDocumentSchema = documentSchema
  .partial()
  .superRefine((data, ctx) => {
    const parentIds = getParentIds(data);

    if (parentIds.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A document can belong to only one record.",
        path: ["allocationId"],
      });
    }
  });

/*
=====================================
Types
=====================================
*/

export type CreateDocumentDto = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentDto = z.infer<typeof updateDocumentSchema>;
