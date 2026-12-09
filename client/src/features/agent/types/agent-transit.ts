
export type AgentTransitItemType = "TRUCK" | "CONTAINER";

export type AgentTransitTransportMode = "ROAD" | "SEA" | "AIR" | "RAIL";

export type AgentTransitCurrency =
  | "NGN" | "USD" | "EUR" | "GBP" | "GHS" | "XOF" | "XAF" | "CNY"
  | "AED" | "ZAR" | "CAD" | "AUD" | "JPY" | "CHF" | "INR" | "KES" | "SAR" | "CFA";

export const AGENT_TRANSIT_CURRENCY_OPTIONS: Array<{
  value: AgentTransitCurrency;
  label: string;
}> = [
  { value: "NGN", label: "NGN — Nigerian Naira" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "GHS", label: "GHS — Ghanaian Cedi" },
  { value: "XOF", label: "XOF — West African CFA Franc" },
  { value: "XAF", label: "XAF — Central African CFA Franc" },
  { value: "CNY", label: "CNY — Chinese Yuan" },
  { value: "AED", label: "AED — UAE Dirham" },
  { value: "ZAR", label: "ZAR — South African Rand" },
  { value: "CAD", label: "CAD — Canadian Dollar" },
  { value: "AUD", label: "AUD — Australian Dollar" },
  { value: "JPY", label: "JPY — Japanese Yen" },
  { value: "CHF", label: "CHF — Swiss Franc" },
  { value: "INR", label: "INR — Indian Rupee" },
  { value: "KES", label: "KES — Kenyan Shilling" },
  { value: "SAR", label: "SAR — Saudi Riyal" },
  { value: "CFA", label: "CFA — Legacy CFA Franc" },
];

export type AgentTransitPaymentStatus =
  | "UNPAID"
  | "ADVANCE"
  | "PARTIALLY_PAID"
  | "PAID";

export type AgentTransitDocumentType =
  | "COMMERCIAL_INVOICE"
  | "PACKING_LIST"
  | "BILL_OF_LADING"
  | "NXP"
  | "XF"
  | "CCI"
  | "E_NUMBER"
  | "INSURANCE"
  | "INSPECTION_CERTIFICATE"
  | "EXPORT_PERMIT"
  | "CONTAINER_DOCUMENT"
  | "TERMINAL_PAYMENT_RECEIPT"
  | "TRANSIT_INVOICE"
  | "OTHER";

export interface AgentTransitUserSummary {
  id: string;
  name: string;
  email: string;
}

export interface AgentTransitDocument {
  id: string;
  type: AgentTransitDocumentType;
  fileName: string;
  originalName?: string | null;
  fileUrl: string;
  mimeType?: string | null;
  fileSize?: number | null;
  remarks?: string | null;
  uploadedAt: string;
  uploadedBy?: AgentTransitUserSummary | null;
}

export interface AgentTransitPayment {
  id: string;
  amount: string | number;
  paymentType: "ADVANCE" | "REGULAR";
  paymentDate: string;
  paymentMethod?: string | null;
  reference?: string | null;
  description?: string | null;
  notes?: string | null;
  recordedBy?: AgentTransitUserSummary | null;
}

export interface AgentTransitItemEditRequest {
  id: string;
  reason: string;
  requestedChanges: Record<string, unknown>;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  reviewerNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  requestedBy?: AgentTransitUserSummary | null;
  reviewedBy?: AgentTransitUserSummary | null;
}

export interface AgentTransitItemLockEvent {
  id: string;
  action: "LOCKED" | "UNLOCKED" | "AUTO_LOCKED" | "AUTO_UNLOCKED";
  reason?: string | null;
  createdAt: string;
  actor?: AgentTransitUserSummary | null;
}

export interface AgentTransitContainerSummary {
  id: string;
  containerNumber: string;
  sealNumber?: string | null;
  containerType?: string | null;
  containerSize?: string | null;
}

/**
 * Individual truck/container item.
 * Goods name and goods description belong here.
 * Transit number is generated automatically by the backend.
 */
export interface AgentTransitItem {
  id: string;
  agentTransitId: string;
  transitNumber: string;
  itemType: AgentTransitItemType;
  itemDate: string;

  // Goods information
  goodsName: string;
  goodsDescription?: string | null;

  // Container details
  containerId?: string | null;
  containerName?: string | null;
  containerNumber?: string | null;
  sealNumber?: string | null;
  containerType?: string | null;
  containerSize?: string | null;

  // Truck details
  truckName?: string | null;
  frontPlateNumber?: string | null;
  backPlateNumber?: string | null;

  // Route information
  origin: string;
  destination: string;
  transportMode: AgentTransitTransportMode;

  // Transport details
  transporter?: string | null;
  transitInvoice?: string | null;
  agentNumber?: string | null;

  // Pricing
  quantity?: string | number | null;
  unitPrice?: string | number | null;
  totalPrice: string | number;
  currency: AgentTransitCurrency;
  paymentStatus: AgentTransitPaymentStatus;

  // Lock information
  isLocked: boolean;
  lockedAt?: string | null;
  lockedById?: string | null;
  lockSource?: "ADMIN" | "PAYMENT_COMPLETED" | null;
  lockReason?: string | null;
  lockedBy?: AgentTransitUserSummary | null;
  lockEvents?: AgentTransitItemLockEvent[];

  createdAt: string;
  updatedAt: string;

  container?: AgentTransitContainerSummary | null;
  payments?: AgentTransitPayment[];
  documents?: AgentTransitDocument[];
  editRequests?: AgentTransitItemEditRequest[];
}

/**
 * Parent Agent Transit record.
 * Goods information is stored on its individual items.
 */
export interface AgentTransit {
  id: string;
  ownerName: string;
  agentId: string;
  transitDate: string;
  createdAt: string;
  updatedAt: string;

  agent?: AgentTransitUserSummary;
  items: AgentTransitItem[];
  documents?: AgentTransitDocument[];

  _count?: {
    items: number;
    documents: number;
  };
}

/**
 * Lightweight item data returned by the transit listing endpoint.
 */
export interface AgentTransitListItem
  extends Omit<AgentTransit, "items" | "documents"> {
  items: Array<
    Pick<
      AgentTransitItem,
      | "id"
      | "transitNumber"
      | "itemType"
      | "goodsName"
      | "goodsDescription"
      | "truckName"
      | "containerNumber"
      | "frontPlateNumber"
      | "backPlateNumber"
      | "itemDate"
      | "quantity"
      | "unitPrice"
      | "totalPrice"
      | "currency"
      | "paymentStatus"
    >
  >;

  _count?: {
    items: number;
    documents: number;
  };
}

export interface AgentTransitQuery {
  page?: number;
  limit?: number;
  search?: string;
  agentId?: string;
  sortBy?: "transitDate" | "ownerName" | "createdAt";
  sortOrder?: "asc" | "desc";
}

export interface AgentTransitPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AgentTransitPaymentPayload {
  amount: number;
  paymentType: "ADVANCE" | "REGULAR";
  paymentDate?: string;
  paymentMethod?: string;
  reference?: string;
  description?: string;
  notes?: string;
}

export interface AgentTransitPaymentSummary {
  totalPrice: string | number;
  totalPaid: string | number;
  balance: string | number;
  paymentStatus: AgentTransitPaymentStatus;
  currency: AgentTransitCurrency;
}
