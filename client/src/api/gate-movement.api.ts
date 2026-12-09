import api from "../lib/axios";


export type GateType = "TERMINAL_GATE" | "ECOWAS_GATE";
export type GateMovementStatus = "PENDING" | "CLEARED" | "CROSSED" | "CANCELLED";

export interface GateMovementItem {
  id: string;
  gateMovementId?: string;
  itemDate: string;
  containerId?: string | null;
  containerNumber: string;
  yardStoreNumber?: string | null;
  truckFrontPlate: string;
  truckBackPlate: string;
  gateType: GateType;
  status: GateMovementStatus;
  crossedAt?: string | null;
  clearedAt?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
  container?: {
    id: string;
    containerNumber: string;
    containerSize?: string;
    containerType?: string;
    status?: string;
    shippingLine?: string | null;
    shipment?: {
      id: string;
      shipmentNumber: string;
      shipmentDate?: string;
      status?: string;
      transportMode?: string;
      bookingNumber?: string | null;
      shippingLine?: string | null;
      vesselName?: string | null;
      voyageNumber?: string | null;
      client?: { id: string; companyName: string } | null;
      exporter?: { id: string; name: string } | null;
      consignee?: { id: string; name: string } | null;
    } | null;
  } | null;
}

export interface GateMovement {
  id: string;
  clientId?: string | null;
  clientName: string;
  gateDate: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  client?: {
    id: string;
    companyName: string;
    contactPerson?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
  items?: GateMovementItem[];
  _count?: { items: number };
  documents?: Array<{
    id: string;
    fileName: string;
    fileUrl: string;
    type?: string | null;
    uploadedAt?: string;
  }>;
}

export interface CreateGateMovementDto {
  clientId?: string | null;
  clientName: string;
  gateDate: string;
  notes?: string;
}

export interface UpdateGateMovementDto {
  clientId?: string | null;
  clientName?: string;
  gateDate?: string;
  notes?: string | null;
}

export interface CreateGateMovementItemDto {
  itemDate: string;
  containerId?: string | null;
  containerNumber?: string;
  yardStoreNumber?: string;
  truckFrontPlate: string;
  truckBackPlate: string;
  gateType: GateType;
  status?: GateMovementStatus;
  notes?: string;
}

export type UpdateGateMovementItemDto = Partial<CreateGateMovementItemDto>;

export interface UpdateGateMovementItemStatusDto {
  status: GateMovementStatus;
}

export interface GateMovementFilters {
  search?: string;
  clientName?: string;
  gateType?: GateType;
  status?: GateMovementStatus;
  containerNumber?: string;
  yardStoreNumber?: string;
  shipmentId?: string;
  shipmentNumber?: string;
  fromDate?: string;
  toDate?: string;
}

export interface GateMovementListResponse {
  success: boolean;
  data: GateMovement[];
}

export interface GateMovementResponse {
  success: boolean;
  data: GateMovement;
  message?: string;
}

export interface GateMovementItemResponse {
  success: boolean;
  data: GateMovementItem;
  message?: string;
}

export interface GateMovementDeleteResponse {
  success: boolean;
  message?: string;
}

export interface GateMovementStatistics {
  /** Number of parent Gate Movement records. */
  total: number;
  /** Number of individual truck/container entries. */
  totalItems: number;
  pending: number;
  cleared: number;
  crossed: number;
  cancelled: number;
  terminalGate: number;
  ecowasGate: number;
}

export interface GateStatisticsResponse {
  success: boolean;
  data: GateMovementStatistics;
}

/* =========================================
   GET ALL PARENT RECORDS
========================================= */
export async function getGateMovements(params?: GateMovementFilters) {
  const { data } = await api.get<GateMovementListResponse>(
    "/gate-movements",
    { params },
  );
  return data;
}

/* =========================================
   GET ONE PARENT WITH ITS ITEMS
========================================= */
export async function getGateMovement(id: string) {
  const { data } = await api.get<GateMovementResponse>(
    `/gate-movements/${encodeURIComponent(id)}`,
  );
  return data;
}

/* =========================================
   CREATE PARENT
========================================= */
export async function createGateMovement(payload: CreateGateMovementDto) {
  const { data } = await api.post<GateMovementResponse>(
    "/gate-movements",
    payload,
  );
  return data;
}

/* =========================================
   UPDATE PARENT
========================================= */
export async function updateGateMovement({
  id,
  payload,
}: {
  id: string;
  payload: UpdateGateMovementDto;
}) {
  const { data } = await api.patch<GateMovementResponse>(
    `/gate-movements/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
}

/* =========================================
   CREATE ITEM UNDER A PARENT
========================================= */
export async function createGateMovementItem({
  gateMovementId,
  payload,
}: {
  gateMovementId: string;
  payload: CreateGateMovementItemDto;
}) {
  const { data } = await api.post<GateMovementItemResponse>(
    `/gate-movements/${encodeURIComponent(gateMovementId)}/items`,
    payload,
  );
  return data;
}

/* =========================================
   UPDATE ITEM
========================================= */
export async function updateGateMovementItem({
  gateMovementId,
  itemId,
  payload,
}: {
  gateMovementId: string;
  itemId: string;
  payload: UpdateGateMovementItemDto;
}) {
  const { data } = await api.patch<GateMovementItemResponse>(
    `/gate-movements/${encodeURIComponent(gateMovementId)}/items/${encodeURIComponent(itemId)}`,
    payload,
  );
  return data;
}

/* =========================================
   UPDATE ITEM STATUS
   Status belongs to GateMovementItem, not parent.
========================================= */
export async function updateGateMovementItemStatus({
  gateMovementId,
  itemId,
  status,
}: {
  gateMovementId: string;
  itemId: string;
  status: GateMovementStatus;
}) {
  const { data } = await api.patch<GateMovementItemResponse>(
    `/gate-movements/${encodeURIComponent(gateMovementId)}/items/${encodeURIComponent(itemId)}/status`,
    { status },
  );
  return data;
}

/* =========================================
   DELETE ITEM
========================================= */
export async function deleteGateMovementItem({
  gateMovementId,
  itemId,
}: {
  gateMovementId: string;
  itemId: string;
}) {
  const { data } = await api.delete<GateMovementDeleteResponse>(
    `/gate-movements/${encodeURIComponent(gateMovementId)}/items/${encodeURIComponent(itemId)}`,
  );
  return data;
}

/* =========================================
   DELETE PARENT
========================================= */
export async function deleteGateMovement(id: string) {
  const { data } = await api.delete<GateMovementDeleteResponse>(
    `/gate-movements/${encodeURIComponent(id)}`,
  );
  return data;
}

/* =========================================
   STATISTICS
========================================= */
export async function getGateStatistics() {
  const { data } = await api.get<GateStatisticsResponse>(
    "/gate-movements/statistics",
  );
  return data;
}
