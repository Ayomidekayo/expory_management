import { useQuery } from "@tanstack/react-query";
import { getTerminalLoading } from "../api/terminal-loading.api";


export function useTerminalLoading(id: string) {
  return useQuery({
    queryKey: ["terminal-loadings", id],
    queryFn: () => getTerminalLoading(id),
    enabled: Boolean(id),
  });
}
