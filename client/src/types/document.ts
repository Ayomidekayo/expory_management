
import type { DocumentType } from "./enums";

import type { Shipment } from "./shipment.types";
import type { Container } from "./container.type";
import type { PackingList } from "./packing-list";
import type { Invoice } from "./invoice";
import type { Allocation } from "./allocation.types";
import type { Transit } from "./transit.type";

/*
===========================================
QUERY
===========================================
*/

export interface DocumentQuery {
  page?: number;
  limit?: number;
  search?: string;

  exporterId?: string;
  clientId?: string;
  consigneeId?: string;

  allocationId?: string;
  shipmentId?: string;
  containerId?: string;
  packingListId?: string;
  invoiceId?: string;
  transitId?: string;

  transportId?: string;
  transporterId?: string;
  transitMovementId?: string;
  gateMovementId?: string;

  agentTransitId?: string;
  agentTransitItemId?: string;

  terminalLoadingId?: string;
  terminalLoadingItemId?: string;

  type?: DocumentType;

  sortBy?: "uploadedAt" | "fileName" | "type";
  sortOrder?: "asc" | "desc";
}

/*
===========================================
DOCUMENT
===========================================
*/

export interface Document {
  id: string;

  documentType: DocumentType;
  type: DocumentType;

  fileName: string;
  fileUrl: string;

  mimeType?: string;
  fileSize?: number;
  remarks?: string;

  exporterId?: string;
  clientId?: string;
  consigneeId?: string;

  allocationId?: string;
  shipmentId?: string;
  containerId?: string;
  packingListId?: string;
  invoiceId?: string;
  transitId?: string;

  transportId?: string;
  transporterId?: string;
  transitMovementId?: string;
  gateMovementId?: string;

  agentTransitId?: string;
  agentTransitItemId?: string;

  terminalLoadingId?: string;
  terminalLoadingItemId?: string;

  shipment?: Shipment;
  allocation?: Allocation;
  container?: Container;
  packingList?: PackingList;
  invoice?: Invoice;
  transit?: Transit;

  uploadedAt: string;
  createdAt: string;
  updatedAt: string;
}

/*
===========================================
CREATE
===========================================
*/

export type DocumentAttachTarget =
  | "EXPORTER"
  | "CLIENT"
  | "CONSIGNEE"
  | "ALLOCATION"
  | "SHIPMENT"
  | "CONTAINER"
  | "PACKING_LIST"
  | "INVOICE"
  | "TRANSIT"
  | "TRANSPORT"
  | "TRANSPORTER"
  | "TRANSIT_MOVEMENT"
  | "GATE_MOVEMENT"
  | "AGENT_TRANSIT"
  | "AGENT_TRANSIT_ITEM"
  | "TERMINAL_LOADING"
  | "TERMINAL_LOADING_ITEM";

export interface CreateDocumentDto {
  type: DocumentType;

  attachTo: DocumentAttachTarget;

  remarks?: string;

  exporterId?: string;
  clientId?: string;
  consigneeId?: string;

  allocationId?: string;
  shipmentId?: string;
  containerId?: string;
  packingListId?: string;
  invoiceId?: string;
  transitId?: string;

  transportId?: string;
  transporterId?: string;
  transitMovementId?: string;
  gateMovementId?: string;

  agentTransitId?: string;
  agentTransitItemId?: string;

  terminalLoadingId?: string;
  terminalLoadingItemId?: string;

  file: File;
}

/*
===========================================
UPDATE
===========================================
*/

export type UpdateDocumentDto = Partial<CreateDocumentDto>;
