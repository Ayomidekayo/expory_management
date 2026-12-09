import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createGateMovement,
  createGateMovementItem,
  deleteGateMovement,
  deleteGateMovementItem,
  getGateMovement,
  getGateMovements,
  getGateStatistics,
  updateGateMovement,
  updateGateMovementItem,
  updateGateMovementItemStatus,
  type CreateGateMovementItemDto,
  type GateMovementFilters,
  type GateMovementStatus,
  type UpdateGateMovementDto,
  type UpdateGateMovementItemDto,
} from "../../api/gate-movement.api";

/**
 * Refreshes the parent list, statistics, and (when supplied) one detail query.
 * Gate status and operational fields belong to GateMovementItem, so every
 * item mutation refreshes its parent detail as well as the list/statistics.
 */
function invalidateGateMovementQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  gateMovementId?: string,
) {
  void queryClient.invalidateQueries({
    queryKey: ["gate-movements"],
  });

  void queryClient.invalidateQueries({
    queryKey: ["gate-statistics"],
  });

  if (gateMovementId) {
    void queryClient.invalidateQueries({
      queryKey: ["gate-movement", gateMovementId],
    });
  } else {
    void queryClient.invalidateQueries({
      queryKey: ["gate-movement"],
    });
  }
}

/* =========================================
   GET ALL PARENT RECORDS
========================================= */

export function useGateMovements(params?: GateMovementFilters) {
  return useQuery({
    queryKey: ["gate-movements", params],
    queryFn: () => getGateMovements(params),
  });
}

/* =========================================
   GET ONE PARENT WITH ITS ITEMS
========================================= */

export function useGateMovement(id?: string) {
  return useQuery({
    queryKey: ["gate-movement", id],
    queryFn: () => getGateMovement(id as string),
    enabled: Boolean(id),
  });
}

/* =========================================
   STATISTICS
========================================= */

export function useGateStatistics() {
  return useQuery({
    queryKey: ["gate-statistics"],
    queryFn: getGateStatistics,
  });
}

/* =========================================
   CREATE PARENT
========================================= */

export function useCreateGateMovement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGateMovement,
    onSuccess: () => {
      invalidateGateMovementQueries(queryClient);
    },
  });
}

/* =========================================
   UPDATE PARENT DETAILS
========================================= */

export function useUpdateGateMovement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateGateMovementDto;
    }) => updateGateMovement({ id, payload }),

    onSuccess: (_data, variables) => {
      invalidateGateMovementQueries(queryClient, variables.id);
    },
  });
}

/* =========================================
   CREATE ITEM UNDER PARENT
========================================= */

export function useCreateGateMovementItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      gateMovementId,
      payload,
    }: {
      gateMovementId: string;
      payload: CreateGateMovementItemDto;
    }) => createGateMovementItem({ gateMovementId, payload }),

    onSuccess: (_data, variables) => {
      invalidateGateMovementQueries(queryClient, variables.gateMovementId);
    },
  });
}

/* =========================================
   UPDATE ITEM
========================================= */

export function useUpdateGateMovementItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      gateMovementId,
      itemId,
      payload,
    }: {
      gateMovementId: string;
      itemId: string;
      payload: UpdateGateMovementItemDto;
    }) => updateGateMovementItem({ gateMovementId, itemId, payload }),

    onSuccess: (_data, variables) => {
      invalidateGateMovementQueries(queryClient, variables.gateMovementId);
    },
  });
}

/* =========================================
   UPDATE ITEM STATUS
   Status belongs to GateMovementItem, not the parent.
========================================= */

export function useUpdateGateMovementItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      gateMovementId,
      itemId,
      status,
    }: {
      gateMovementId: string;
      itemId: string;
      status: GateMovementStatus;
    }) => updateGateMovementItemStatus({ gateMovementId, itemId, status }),

    onSuccess: (_data, variables) => {
      invalidateGateMovementQueries(queryClient, variables.gateMovementId);
    },
  });
}

/** Backwards-compatible hook name; status updates still require parent and item IDs. */
export function useUpdateGateMovementStatus() {
  return useUpdateGateMovementItemStatus();
}

/* =========================================
   DELETE ITEM
========================================= */

export function useDeleteGateMovementItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      gateMovementId,
      itemId,
    }: {
      gateMovementId: string;
      itemId: string;
    }) => deleteGateMovementItem({ gateMovementId, itemId }),

    onSuccess: (_data, variables) => {
      invalidateGateMovementQueries(queryClient, variables.gateMovementId);
    },
  });
}

/* =========================================
   DELETE PARENT AND ITS ITEMS
========================================= */

export function useDeleteGateMovement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteGateMovement(id),

    onSuccess: (_data, id) => {
      invalidateGateMovementQueries(queryClient, id);
    },
  });
}
