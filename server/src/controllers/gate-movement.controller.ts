import {
  Request,
  Response,
  NextFunction,
} from "express";

import gateMovementService from "../services/gate-movement.service";

import {
  createGateMovementSchema,
  updateGateMovementSchema,
  createGateMovementItemSchema,
  updateGateMovementItemSchema,
  updateGateMovementItemStatusSchema,
  gateMovementQuerySchema,
} from "../validations/gate-movement.validation";

/**
 * Express route parameters can be typed as string | string[] depending on
 * the installed Express typings and route configuration. Service methods
 * receive one validated string ID, so normalize the value at the boundary.
 */
function getRouteParam(
  value: string | string[] | undefined,
  name: string,
): string {
  const normalized = Array.isArray(value) ? value[0] : value;

  if (typeof normalized !== "string" || normalized.trim().length === 0) {
    throw new Error(`Missing or invalid route parameter: ${name}`);
  }

  return normalized;
}

class GateMovementController {
  /* =========================================
     CREATE PARENT
  ========================================= */

  async create(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = createGateMovementSchema.parse(req.body);
      const movement = await gateMovementService.create(data);

      return res.status(201).json({
        success: true,
        message: "Gate movement created successfully.",
        data: movement,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     FIND ALL PARENTS
  ========================================= */

  async findAll(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const query = gateMovementQuerySchema.parse(req.query);
      const movements = await gateMovementService.findAll(query);

      return res.status(200).json({
        success: true,
        data: movements,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     FIND ONE PARENT
  ========================================= */

  async findById(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const movement = await gateMovementService.findById(movementId);
      return res.status(200).json({ success: true, data: movement });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     UPDATE PARENT
  ========================================= */

  async update(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const data = updateGateMovementSchema.parse(req.body);
      const movement = await gateMovementService.update(movementId, data);

      return res.status(200).json({
        success: true,
        message: "Gate movement updated successfully.",
        data: movement,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     CREATE ITEM UNDER PARENT
     POST /:id/items
  ========================================= */

  async createItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const data = createGateMovementItemSchema.parse(req.body);
      const item = await gateMovementService.createItem(movementId, data);

      return res.status(201).json({
        success: true,
        message: "Gate movement item added successfully.",
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     UPDATE ITEM
     PATCH /:id/items/:itemId
  ========================================= */

  async updateItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const itemId = getRouteParam(req.params.itemId, "itemId");
      const data = updateGateMovementItemSchema.parse(req.body);
      const item = await gateMovementService.updateItem(movementId, itemId, data);

      return res.status(200).json({
        success: true,
        message: "Gate movement item updated successfully.",
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     UPDATE ITEM STATUS
     PATCH /:id/items/:itemId/status
  ========================================= */

  async updateItemStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const itemId = getRouteParam(req.params.itemId, "itemId");
      const { status } = updateGateMovementItemStatusSchema.parse(req.body);
      const item = await gateMovementService.updateItemStatus(movementId, itemId, status);

      return res.status(200).json({
        success: true,
        message: "Gate movement item status updated successfully.",
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     DELETE ITEM
     DELETE /:id/items/:itemId
  ========================================= */

  async deleteItem(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      const itemId = getRouteParam(req.params.itemId, "itemId");
      await gateMovementService.deleteItem(movementId, itemId);
      return res.status(200).json({
        success: true,
        message: "Gate movement item deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     DELETE PARENT
  ========================================= */

  async delete(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const movementId = getRouteParam(req.params.id, "id");
      await gateMovementService.delete(movementId);
      return res.status(200).json({
        success: true,
        message: "Gate movement deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  /* =========================================
     STATISTICS
  ========================================= */

  async statistics(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const statistics = await gateMovementService.getStatistics();
      return res.status(200).json({ success: true, data: statistics });
    } catch (error) {
      next(error);
    }
  }
}

export default new GateMovementController();
