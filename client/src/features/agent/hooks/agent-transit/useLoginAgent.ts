import { useMutation } from "@tanstack/react-query";
import { loginAgent } from "../../api/agent-auth.api";


export function useLoginAgent() {
  return useMutation({
    mutationFn: loginAgent,
  });
}
