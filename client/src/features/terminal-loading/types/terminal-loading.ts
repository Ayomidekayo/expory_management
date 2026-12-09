export type TerminalLoadingItemStatus =
  | "PENDING"
  | "LOADING_IN_PROGRESS"
  | "PASSED"
  | "LOADING_COMPLETED";

export type TerminalLoadingContainerSize = "FT20" | "FT40";

export interface TerminalLoadingQuery {
  page?: number;
  limit?: number;
  search?: string;
  clientId?: string;
  isClosed?: "true" | "false";
  fromDate?: string;
  toDate?: string;
  sortBy?: "loadingDate" | "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

export interface TerminalLoadingClientOption {
  id: string;
  companyName: string;
  clientCode?: string | null;
}

export interface TerminalLoadingShipmentOption {
  id: string;
  shipmentNumber: string;
  shipmentDate: string;
  status: string;
  transportMode?: string | null;
  client?: { id: string; companyName: string } | null;
}

export interface TerminalLoadingDocument {
  id: string;
  fileName: string;
  fileUrl: string;
  type?: string | null;
  documentType?: string | null;
  fileSize?: number | null;
  uploadedAt?: string | null;
  createdAt?: string | null;
}

export interface TerminalLoadingContainer {
  id: string;
  containerId?: string | null;
  containerNumber?: string | null;
  size: TerminalLoadingContainerSize;
  container?: {
    id: string;
    containerNumber: string;
    containerSize: string;
    shipmentId?: string | null;
  } | null;
}

export interface TerminalLoadingItem {
  id: string;
  terminalLoadingId: string;
  shipmentId?: string | null;
  shipmentNumber: string;
  frontPlateNumber?: string | null;
  backPlateNumber?: string | null;
  status: TerminalLoadingItemStatus;
  remarks?: string | null;
  createdAt: string;
  updatedAt: string;
  shipment?: {
    id: string;
    shipmentNumber: string;
    shipmentDate?: string;
    status?: string;
    client?: { id: string; companyName: string } | null;
  } | null;
  containers: TerminalLoadingContainer[];
  documents?: TerminalLoadingDocument[];
  totalFeet?: number;
  terminalLoading?: { id: string; isClosed: boolean; clientName: string };
}

export interface TerminalLoading {
  id: string;
  clientId?: string | null;
  clientName: string;
  loadingDate: string;
  isClosed: boolean;
  closedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  client?: {
    id: string;
    companyName: string;
    contactPerson?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
  createdBy?: { id: string; name: string; email?: string | null } | null;
  closedBy?: { id: string; name: string; email?: string | null } | null;
  items: TerminalLoadingItem[];
  documents?: TerminalLoadingDocument[];
  _count?: { items: number; documents: number };
}

export interface TerminalLoadingListItem extends Omit<TerminalLoading, "items"> {
  items: Array<Pick<TerminalLoadingItem, "id" | "status" | "containers"> & { totalFeet?: number }>;
  _count: { items: number; documents: number };
}

export interface TerminalLoadingPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TerminalLoadingListResponse {
  success: boolean;
  data: TerminalLoadingListItem[];
  pagination: TerminalLoadingPagination;
}

export interface TerminalLoadingResponse {
  success: boolean;
  data: TerminalLoading;
  message?: string;
}

export interface CreateTerminalLoadingPayload {
  clientId?: string | null;
  clientName?: string;
  loadingDate?: string;
}

export interface UpdateTerminalLoadingPayload {
  clientId?: string | null;
  clientName?: string | null;
  loadingDate?: string;
}

export interface TerminalLoadingContainerInput {
  containerNumber?: string;
  size: TerminalLoadingContainerSize;
  containerId?: string | null;
}

export interface CreateTerminalLoadingItemPayload {
  shipmentId?: string | null;
  shipmentNumber?: string;
  frontPlateNumber?: string;
  backPlateNumber?: string;
  containers: TerminalLoadingContainerInput[];
  remarks?: string;
}

export interface UpdateTerminalLoadingItemPayload {
  shipmentId?: string | null;
  shipmentNumber?: string;
  frontPlateNumber?: string;
  backPlateNumber?: string;
  containers?: TerminalLoadingContainerInput[];
  remarks?: string;
}

export interface TerminalLoadingOptionResponse<T> {
  success: boolean;
  data: T[];
}
