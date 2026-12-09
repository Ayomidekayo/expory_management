import type { NextFunction, Request, RequestHandler, Response } from "express";
import { z } from "zod";

import { terminalLoadingService } from "../services/terminal-loading.service";
import { ApiError } from "../utils/ApiError";
import { optionQuerySchema, terminalLoadingQuerySchema } from "../validations/terminal-loading-query.validation";
import {
  createTerminalLoadingItemSchema,
  createTerminalLoadingSchema,
  updateTerminalLoadingItemSchema,
  updateTerminalLoadingItemStatusSchema,
  updateTerminalLoadingSchema,
} from "../validations/terminal-loading.validation";

const asyncHandler = (
  handler: (req: Request, res: Response) => Promise<unknown>,
): RequestHandler => (req, res, next: NextFunction) => {
  void handler(req, res).catch(next);
};

const parse = <T>(schema: z.ZodType<T>, input: unknown): T => {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join(".") || "input"}: ${issue.message}`)
      .join("; ");
    throw new ApiError(400, message);
  }
  return result.data;
};

const getActorId = (req: Request): string => {
  const user = req.user;
  if (!user?.id) throw new ApiError(401, "Authentication required.");
  return user.id;
};

const terminalLoadingController = {
  shipmentOptions: asyncHandler(async (req, res) => {
    const query = parse(optionQuerySchema, req.query);
    const data = await terminalLoadingService.shipmentOptions(query);
    res.status(200).json({ success: true, data });
  }),

  clientOptions: asyncHandler(async (req, res) => {
    const query = parse(optionQuerySchema, req.query);
    const data = await terminalLoadingService.clientOptions(query);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const payload = parse(createTerminalLoadingSchema, req.body);
    const data = await terminalLoadingService.create(payload, getActorId(req));
    res.status(201).json({ success: true, message: "Terminal loading record created successfully.", data });
  }),

  findAll: asyncHandler(async (req, res) => {
    const query = parse(terminalLoadingQuerySchema, req.query);
    const result = await terminalLoadingService.findAll(query);
    res.status(200).json({ success: true, ...result });
  }),

  findOne: asyncHandler(async (req, res) => {
    const data = await terminalLoadingService.findById(String(req.params.id));
    res.status(200).json({ success: true, data });
  }),

  update: asyncHandler(async (req, res) => {
    const payload = parse(updateTerminalLoadingSchema, req.body);
    const data = await terminalLoadingService.update(String(req.params.id), payload);
    res.status(200).json({ success: true, message: "Terminal loading record updated successfully.", data });
  }),

  close: asyncHandler(async (req, res) => {
    const data = await terminalLoadingService.close(String(req.params.id), getActorId(req));
    res.status(200).json({ success: true, message: "Terminal loading record closed successfully.", data });
  }),

  reopen: asyncHandler(async (req, res) => {
    const data = await terminalLoadingService.reopen(String(req.params.id));
    res.status(200).json({ success: true, message: "Terminal loading record reopened successfully.", data });
  }),

  delete: asyncHandler(async (req, res) => {
    const data = await terminalLoadingService.delete(String(req.params.id));
    res.status(200).json({ success: true, message: "Terminal loading record deleted successfully.", data });
  }),

  addItem: asyncHandler(async (req, res) => {
    const payload = parse(createTerminalLoadingItemSchema, req.body);
    const data = await terminalLoadingService.addItem(String(req.params.id), payload);
    res.status(201).json({ success: true, message: "Truck added to terminal loading successfully.", data });
  }),

  updateItem: asyncHandler(async (req, res) => {
    const payload = parse(updateTerminalLoadingItemSchema, req.body);
    const data = await terminalLoadingService.updateItem(String(req.params.itemId), payload);
    res.status(200).json({ success: true, message: "Truck item updated successfully.", data });
  }),

  updateItemStatus: asyncHandler(async (req, res) => {
    const payload = parse(updateTerminalLoadingItemStatusSchema, req.body);
    const data = await terminalLoadingService.updateItemStatus(String(req.params.itemId), payload);
    res.status(200).json({ success: true, message: "Truck loading status updated successfully.", data });
  }),

  deleteItem: asyncHandler(async (req, res) => {
    const data = await terminalLoadingService.deleteItem(String(req.params.itemId));
    res.status(200).json({ success: true, message: "Truck item deleted successfully.", data });
  }),
};

export default terminalLoadingController;
