import { Router } from "express";

import authenticate from "../middleware/auth.middleware";
import requirePermission from "../middleware/permission.middleware";
import { Permission } from "../generated";
import gateMovementController from "../controllers/gate-movement.controller";

const router = Router();

// Every Gate Movement route requires an authenticated user.
router.use(authenticate);

/* =========================================
   STATISTICS
   Register before /:id so "statistics" is
   never interpreted as a parent record ID.
========================================= */
router.get(
  "/statistics",
  requirePermission(Permission.VIEW_GATES),
  gateMovementController.statistics,
);

/* =========================================
   PARENT RECORDS
========================================= */
router.post(
  "/",
  requirePermission(Permission.CREATE_GATE),
  gateMovementController.create,
);

router.get(
  "/",
  requirePermission(Permission.VIEW_GATES),
  gateMovementController.findAll,
);

/* =========================================
   INDIVIDUAL ITEMS
========================================= */
router.post(
  "/:id/items",
  requirePermission(Permission.CREATE_GATE),
  gateMovementController.createItem,
);

router.patch(
  "/:id/items/:itemId/status",
  requirePermission(Permission.EDIT_GATE),
  gateMovementController.updateItemStatus,
);

router.patch(
  "/:id/items/:itemId",
  requirePermission(Permission.EDIT_GATE),
  gateMovementController.updateItem,
);

router.delete(
  "/:id/items/:itemId",
  requirePermission(Permission.DELETE_GATE),
  gateMovementController.deleteItem,
);

/* =========================================
   SINGLE PARENT RECORD
========================================= */
router.get(
  "/:id",
  requirePermission(Permission.VIEW_GATES),
  gateMovementController.findById,
);

router.patch(
  "/:id",
  requirePermission(Permission.EDIT_GATE),
  gateMovementController.update,
);

router.delete(
  "/:id",
  requirePermission(Permission.DELETE_GATE),
  gateMovementController.delete,
);

export default router;
