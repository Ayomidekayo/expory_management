import { Router, type RequestHandler } from "express";

import authenticate from "../middleware/auth.middleware";
import { Permission } from "../generated";
import terminalLoadingController from "../controllers/terminal-loading.controller";

const router = Router();

/**
 * ADMIN bypasses the permission catalogue, matching the existing quotation
 * route convention. Other users need the specific permission grant.
 */
function requireTerminalLoadingPermission(permission: Permission): RequestHandler {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }

    const allowed = user.role === "ADMIN" || (user.permissions ?? []).includes(permission);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this terminal loading action.",
      });
    }
    return next();
  };
}

const canView = requireTerminalLoadingPermission(Permission.VIEW_TERMINAL_LOADINGS);
const canCreate = requireTerminalLoadingPermission(Permission.CREATE_TERMINAL_LOADING);
const canEdit = requireTerminalLoadingPermission(Permission.EDIT_TERMINAL_LOADING);
const canDelete = requireTerminalLoadingPermission(Permission.  DELETE_TERMINAL_LOADING_ITEM
);
const canManageItems = requireTerminalLoadingPermission(Permission.MANAGE_TERMINAL_LOADING_ITEMS);
const canChangeStatus = requireTerminalLoadingPermission(Permission.CHANGE_TERMINAL_LOADING_ITEM_STATUS);
const canClose = requireTerminalLoadingPermission(Permission.CLOSE_TERMINAL_LOADING);

router.use(authenticate);

// Dropdown data routes must be registered before the /:id routes.
router.get("/options/shipments", canView, terminalLoadingController.shipmentOptions);
router.get("/options/clients", canView, terminalLoadingController.clientOptions);

router.get("/", canView, terminalLoadingController.findAll);
router.post("/", canCreate, terminalLoadingController.create);

router.get("/:id", canView, terminalLoadingController.findOne);
router.patch("/:id", canEdit, terminalLoadingController.update);
router.patch("/:id/close", canClose, terminalLoadingController.close);
router.patch("/:id/reopen", canClose, terminalLoadingController.reopen);
router.delete("/:id", canDelete, terminalLoadingController.delete);

router.post("/:id/items", canManageItems, terminalLoadingController.addItem);
router.patch("/items/:itemId", canManageItems, terminalLoadingController.updateItem);
router.patch("/items/:itemId/status", canChangeStatus, terminalLoadingController.updateItemStatus);
router.delete("/items/:itemId", canManageItems, terminalLoadingController.deleteItem);

export default router;
