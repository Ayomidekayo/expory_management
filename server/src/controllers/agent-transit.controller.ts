import type { NextFunction, Request, RequestHandler, Response } from "express";
import { z } from "zod";


import { ApiError } from "../utils/ApiError";
import type { AgentTransitActor } from "../types/agent-transit.types";
import { agentTransitItemLockSchema } from "../validations/agent-transit-item-lock.validation";
import { agentTransitQuerySchema } from "../validations/agent-transit-query.validation";
import {
  agentTransitItemEditChangesSchema,
  createAgentTransitItemEditRequestSchema,
  createAgentTransitItemSchema,
  createAgentTransitSchema,
  reviewAgentTransitItemEditRequestSchema,
  updateAgentTransitSchema,
} from "../validations/agent-transit.validation";
import agentTransitService from "../services/agent-transit.service";

// Do not redeclare Request.user with AgentTransitActor. Express is already
// augmented by the authentication middleware with the complete authenticated user.

// Keep the existing Express Request type.
// Do not redefine or extend its user property.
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

// Check authentication before accessing req.user.
const getAuthenticatedUser = (req: AuthenticatedRequest) => {
  const user = req.user;

  if (!user) {
    throw new ApiError(401, "Authentication required.");
  }

  return user;
};

// Convert the complete authenticated user into AgentTransitActor.
const actorFrom = (req: AuthenticatedRequest): AgentTransitActor => {
  const user = getAuthenticatedUser(req);

  return {
    id: user.id,
    role: String(user.role),
    permissions: user.permissions.map((permission) => String(permission)),
  };
};


function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
      .join("; ");
    throw new ApiError(400, message);
  }
  return result.data;
}

const agentTransitController = {
  create: asyncHandler(async (req, res) => {
    const payload = parse(createAgentTransitSchema, req.body);
    const data = await agentTransitService.create(payload, actorFrom(req));
    res.status(201).json({ success: true, data });
  }),

  findAll: asyncHandler(async (req, res) => {
    const query = parse(agentTransitQuerySchema, req.query);
    const data = await agentTransitService.findAll(query, actorFrom(req));
    res.status(200).json({ success: true, ...data });
  }),

  findOne: asyncHandler(async (req, res) => {
    const data = await agentTransitService.findById(String(req.params.id), actorFrom(req));
    res.status(200).json({ success: true, data });
  }),

  update: asyncHandler(async (req, res) => {
    const payload = parse(updateAgentTransitSchema, req.body);
    const data = await agentTransitService.update(String(req.params.id), payload, actorFrom(req));
    res.status(200).json({ success: true, data });
  }),

  delete: asyncHandler(async (req, res) => {
    const data = await agentTransitService.delete(String(req.params.id), actorFrom(req));
    res.status(200).json({
      success: true,
      message: "Agent transit record deleted successfully.",
      data,
    });
  }),

  addItem: asyncHandler(async (req, res) => {
    const payload = parse(createAgentTransitItemSchema, req.body);
    const data = await agentTransitService.addItem(
      String(req.params.id),
      payload,
      actorFrom(req),
    );
    res.status(201).json({ success: true, data });
  }),

  updateItem: asyncHandler(async (req, res) => {
    const payload = parse(agentTransitItemEditChangesSchema, req.body);
    const data = await agentTransitService.updateItem(
      String(req.params.itemId),
      payload,
      actorFrom(req),
    );
    res.status(200).json({ success: true, data });
  }),

  lockItem: asyncHandler(async (req, res) => {
    const payload = parse(agentTransitItemLockSchema, req.body);
    const data = await agentTransitService.lockItem(
      String(req.params.itemId),
      payload.reason,
      actorFrom(req),
    );
    res.status(200).json({
      success: true,
      message: "Agent transit item locked successfully.",
      data,
    });
  }),

  unlockItem: asyncHandler(async (req, res) => {
    const payload = parse(agentTransitItemLockSchema, req.body);
    const data = await agentTransitService.unlockItem(
      String(req.params.itemId),
      payload.reason,
      actorFrom(req),
    );
    res.status(200).json({
      success: true,
      message: "Agent transit item unlocked successfully.",
      data,
    });
  }),

  deleteItem: asyncHandler(async (req, res) => {
    const data = await agentTransitService.deleteItem(String(req.params.itemId), actorFrom(req));
    res.status(200).json({
      success: true,
      message: "Agent transit item and associated records deleted successfully.",
      data,
    });
  }),

  requestItemEdit: asyncHandler(async (req, res) => {
    const payload = parse(createAgentTransitItemEditRequestSchema, req.body);
    const data = await agentTransitService.requestItemEdit(
      String(req.params.itemId),
      payload,
      actorFrom(req),
    );
    res.status(201).json({ success: true, data });
  }),

  reviewItemEditRequest: asyncHandler(async (req, res) => {
    const payload = parse(reviewAgentTransitItemEditRequestSchema, req.body);
    const data = await agentTransitService.reviewItemEditRequest(
      String(req.params.requestId),
      payload,
      actorFrom(req),
    );
    res.status(200).json({ success: true, data });
  }),
};

export default agentTransitController;
