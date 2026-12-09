import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addTerminalLoadingItem, closeTerminalLoading, createTerminalLoading, deleteTerminalLoading, deleteTerminalLoadingItem, reopenTerminalLoading, updateTerminalLoading, updateTerminalLoadingItem, updateTerminalLoadingItemStatus } from "../api/terminal-loading.api";


function useInvalidateTerminalLoading() {
  const queryClient = useQueryClient();
  return (id?: string) => {
    void queryClient.invalidateQueries({ queryKey: ["terminal-loadings"] });
    if (id) void queryClient.invalidateQueries({ queryKey: ["terminal-loadings", id] });
  };
}

export function useCreateTerminalLoading() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: createTerminalLoading,
    onSuccess: () => invalidate(),
  });
}

export function useUpdateTerminalLoading() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: updateTerminalLoading,
    onSuccess: (record) => invalidate(record.id),
  });
}

export function useCloseTerminalLoading() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: closeTerminalLoading,
    onSuccess: (record) => invalidate(record.id),
  });
}

export function useReopenTerminalLoading() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: reopenTerminalLoading,
    onSuccess: (record) => invalidate(record.id),
  });
}

export function useDeleteTerminalLoading() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: deleteTerminalLoading,
    onSuccess: () => invalidate(),
  });
}

export function useAddTerminalLoadingItem() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: addTerminalLoadingItem,
    onSuccess: (_item, variables) => invalidate(variables.id),
  });
}

export function useUpdateTerminalLoadingItem() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: updateTerminalLoadingItem,
    onSuccess: (item) => invalidate(item.terminalLoadingId),
  });
}

export function useUpdateTerminalLoadingItemStatus() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: updateTerminalLoadingItemStatus,
    onSuccess: (item) => invalidate(item.terminalLoadingId),
  });
}

export function useDeleteTerminalLoadingItem() {
  const invalidate = useInvalidateTerminalLoading();
  return useMutation({
    mutationFn: deleteTerminalLoadingItem,
    onSuccess: () => invalidate(),
  });
}
