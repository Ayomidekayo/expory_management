import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addAgentTransitItem,
  createAgentTransit,
  createAgentTransitPayment,
  deleteAgentTransit,
  deleteAgentTransitItem,
  getAgentTransit,
  getAgentTransits,
  requestAgentTransitItemEdit,
  reviewAgentTransitItemEdit,
  updateAgentTransit,
} from "../../api/agent-transit.api";
import type {
  CreateAgentTransitItemEditRequestPayload,
  CreateAgentTransitItemPayload,
  CreateAgentTransitPayload,
} from "../../api/agent-transit.api";
import type { AgentTransitPaymentPayload, AgentTransitQuery } from "../../types/agent-transit";

export const agentTransitKeys = {
  all: ["agent-transits"] as const,
  lists: () => [...agentTransitKeys.all, "list"] as const,
  list: (query: AgentTransitQuery) => [...agentTransitKeys.lists(), query] as const,
  details: () => [...agentTransitKeys.all, "detail"] as const,
  detail: (id: string) => [...agentTransitKeys.details(), id] as const,
};

export function useAgentTransits(query: AgentTransitQuery) {
  return useQuery({
    queryKey: agentTransitKeys.list(query),
    queryFn: () => getAgentTransits(query),
  });
}

export function useAgentTransit(id: string) {
  return useQuery({
    queryKey: agentTransitKeys.detail(id),
    queryFn: () => getAgentTransit(id),
    enabled: Boolean(id),
  });
}

export function useCreateAgentTransit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAgentTransitPayload) => createAgentTransit(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.lists() }),
  });
}

export function useUpdateAgentTransit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateAgentTransitPayload> }) => updateAgentTransit(id, payload),
    onSuccess: (_, variables) => Promise.all([
      client.invalidateQueries({ queryKey: agentTransitKeys.detail(variables.id) }),
      client.invalidateQueries({ queryKey: agentTransitKeys.lists() }),
    ]),
  });
}

export function useAddAgentTransitItem() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateAgentTransitItemPayload }) => addAgentTransitItem(id, payload),
    onSuccess: (_, variables) => Promise.all([
      client.invalidateQueries({ queryKey: agentTransitKeys.detail(variables.id) }),
      client.invalidateQueries({ queryKey: agentTransitKeys.lists() }),
    ]),
  });
}

export function useDeleteAgentTransit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAgentTransit(id),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.lists() }),
  });
}

export function useDeleteAgentTransitItem() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => deleteAgentTransitItem(itemId),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.all }),
  });
}

export function useCreateAgentTransitPayment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, payload }: { itemId: string; payload: AgentTransitPaymentPayload }) => createAgentTransitPayment(itemId, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.all }),
  });
}

export function useRequestAgentTransitItemEdit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, payload }: { itemId: string; payload: CreateAgentTransitItemEditRequestPayload }) => requestAgentTransitItemEdit(itemId, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.all }),
  });
}

export function useReviewAgentTransitItemEdit() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, payload }: { requestId: string; payload: { decision: "APPROVED" | "REJECTED"; reviewerNote?: string } }) => reviewAgentTransitItemEdit(requestId, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: agentTransitKeys.all }),
  });
}
