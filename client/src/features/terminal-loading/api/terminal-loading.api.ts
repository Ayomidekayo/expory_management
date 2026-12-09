// Change this path if your configured Axios file is elsewhere.

import api from "../../../lib/axios";
import type {
  CreateTerminalLoadingItemPayload,
  CreateTerminalLoadingPayload,
  TerminalLoadingClientOption,
  TerminalLoadingListResponse,
  TerminalLoadingOptionResponse,
  TerminalLoadingQuery,
  TerminalLoadingResponse,
  TerminalLoadingShipmentOption,
  TerminalLoadingItem,
  TerminalLoadingItemStatus,
  UpdateTerminalLoadingItemPayload,
  UpdateTerminalLoadingPayload,
} from "../types/terminal-loading";

export async function getTerminalLoadings(params?: TerminalLoadingQuery) {
  const { data } = await api.get<TerminalLoadingListResponse>(
    "/terminal-loadings",
    { params },
  );

  return data;
}

export async function getTerminalLoading(id: string) {
  const { data } = await api.get<TerminalLoadingResponse>(
    `/terminal-loadings/${id}`,
  );

  return data.data;
}

export async function getTerminalLoadingShipmentOptions(params?: {
  search?: string;
  limit?: number;
}) {
  const { data } = await api.get<
    TerminalLoadingOptionResponse<TerminalLoadingShipmentOption>
  >("/terminal-loadings/options/shipments", { params });

  return data.data;
}

export async function getTerminalLoadingClientOptions(params?: {
  search?: string;
  limit?: number;
}) {
  const { data } = await api.get<
    TerminalLoadingOptionResponse<TerminalLoadingClientOption>
  >("/terminal-loadings/options/clients", { params });

  return data.data;
}

export async function createTerminalLoading(
  payload: CreateTerminalLoadingPayload,
) {
  const { data } = await api.post<TerminalLoadingResponse>(
    "/terminal-loadings",
    payload,
  );

  return data.data;
}

export async function updateTerminalLoading({
  id,
  payload,
}: {
  id: string;
  payload: UpdateTerminalLoadingPayload;
}) {
  const { data } = await api.patch<TerminalLoadingResponse>(
    `/terminal-loadings/${id}`,
    payload,
  );

  return data.data;
}

export async function closeTerminalLoading(id: string) {
  const { data } = await api.patch<TerminalLoadingResponse>(
    `/terminal-loadings/${id}/close`,
  );

  return data.data;
}

export async function reopenTerminalLoading(id: string) {
  const { data } = await api.patch<TerminalLoadingResponse>(
    `/terminal-loadings/${id}/reopen`,
  );

  return data.data;
}

export async function deleteTerminalLoading(id: string) {
  const { data } = await api.delete<TerminalLoadingResponse>(
    `/terminal-loadings/${id}`,
  );

  return data;
}

export async function addTerminalLoadingItem({
  id,
  payload,
}: {
  id: string;
  payload: CreateTerminalLoadingItemPayload;
}) {
  const { data } = await api.post<{
    success: boolean;
    data: TerminalLoadingItem;
  }>(`/terminal-loadings/${id}/items`, payload);

  return data.data;
}

export async function updateTerminalLoadingItem({
  itemId,
  payload,
}: {
  itemId: string;
  payload: UpdateTerminalLoadingItemPayload;
}) {
  const { data } = await api.patch<{
    success: boolean;
    data: TerminalLoadingItem;
  }>(`/terminal-loadings/items/${itemId}`, payload);

  return data.data;
}

export async function updateTerminalLoadingItemStatus({
  itemId,
  status,
}: {
  itemId: string;
  status: TerminalLoadingItemStatus;
}) {
  const { data } = await api.patch<{
    success: boolean;
    data: TerminalLoadingItem;
  }>(`/terminal-loadings/items/${itemId}/status`, {
    status,
  });

  return data.data;
}

export async function deleteTerminalLoadingItem(itemId: string) {
  const { data } = await api.delete<{
    success: boolean;
    data: TerminalLoadingItem;
  }>(`/terminal-loadings/items/${itemId}`);

  return data;
}
