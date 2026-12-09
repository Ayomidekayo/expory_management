import { useMutation } from "@tanstack/react-query";
import { registerAgent } from "../../api/agent-auth.api";


export function useRegisterAgent() {
  return useMutation({
    mutationFn: registerAgent,
  });
}
