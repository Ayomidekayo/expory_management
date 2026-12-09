import { z } from "zod";

export const agentTransitItemLockSchema = z.object({
  reason: z.string().trim().min(3, "Please provide a lock/unlock reason.").max(500),
}).strict();

export type AgentTransitItemLockDto = z.infer<typeof agentTransitItemLockSchema>;
