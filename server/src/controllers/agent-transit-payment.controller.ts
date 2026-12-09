
import type {
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import { z } from "zod";

import { agentTransitPaymentService } from "../services/agent-transit-payment.service";
import { ApiError } from "../utils/ApiError";
import type { AgentTransitActor } from "../types/agent-transit.types";
import { createAgentTransitPaymentSchema } from "../validations/agent-transit-payment.validation";

// Use the application's existing Express Request augmentation.
// Do not redeclare or override its user property.
type AuthenticatedRequest = Request;

type AsyncHandler = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

const asyncHandler = (handler: AsyncHandler): RequestHandler =>
  (req, res, next) => {
    void handler(req, res, next).catch(next);
  };

const getAuthenticatedUser = (req: AuthenticatedRequest) => {
  const user = req.user;

  if (!user) {
    throw new ApiError(401, "Authentication required.");
  }

  return user;
};

const actorFrom = (req: AuthenticatedRequest): AgentTransitActor => {
  const user = getAuthenticatedUser(req);

  return {
    id: user.id,
    role: String(user.role),
    permissions: Array.isArray(user.permissions)
      ? user.permissions.map((permission) => String(permission))
      : [],
  };
};

const getItemId = (req: AuthenticatedRequest): string => {
  const itemId: unknown = req.params.itemId;

  if (typeof itemId !== "string" || !itemId.trim()) {
    throw new ApiError(400, "A valid Agent Transit item ID is required.");
  }

  return itemId.trim();
};

const parse = <T>(schema: z.ZodType<T>, input: unknown): T => {
  const result = schema.safeParse(input);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => {
        const path = issue.path.length
          ? issue.path.join(".")
          : "input";

        return `${path}: ${issue.message}`;
      })
      .join("; ");

    throw new ApiError(400, message);
  }

  return result.data;
};

export const agentTransitPaymentController = {
  findPayments: asyncHandler(async (req, res) => {
    const actor = actorFrom(req);
    const itemId = getItemId(req);

    const data = await agentTransitPaymentService.findPayments(
      itemId,
      actor,
    );

    res.status(200).json({
      success: true,
      data,
    });
  }),

  createPayment: asyncHandler(async (req, res) => {
    const actor = actorFrom(req);
    const itemId = getItemId(req);

    const payload = parse(
      createAgentTransitPaymentSchema,
      req.body,
    );

    const data = await agentTransitPaymentService.createPayment(
      itemId,
      payload,
      actor,
    );

    res.status(201).json({
      success: true,
      message: "Agent Transit payment recorded successfully.",
      data,
    });
  }),
};
