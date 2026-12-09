import { useQuery } from "@tanstack/react-query";
import { getTerminalLoadingClientOptions, getTerminalLoadingShipmentOptions } from "../api/terminal-loading.api";


export function useTerminalLoadingClients(search = "") {
  return useQuery({
    queryKey: ["terminal-loading-client-options", search],
    queryFn: () => getTerminalLoadingClientOptions({ search, limit: 50 }),
    staleTime: 60_000,
  });
}

export function useTerminalLoadingShipments(search = "") {
  return useQuery({
    queryKey: ["terminal-loading-shipment-options", search],
    queryFn: () => getTerminalLoadingShipmentOptions({ search, limit: 50 }),
    staleTime: 30_000,
  });
}
