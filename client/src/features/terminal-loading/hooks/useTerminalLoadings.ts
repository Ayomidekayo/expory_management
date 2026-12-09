import { useQuery } from "@tanstack/react-query";
import type { TerminalLoadingQuery } from "../types/terminal-loading";
import { getTerminalLoadings } from "../api/terminal-loading.api";


export function useTerminalLoadings(params: TerminalLoadingQuery) {
  return useQuery({
    queryKey: ["terminal-loadings", params],
    queryFn: () => getTerminalLoadings(params),
  });
}
