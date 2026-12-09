import { Router } from "express";

import authenticate from "../middleware/auth.middleware";
import requirePermission from "../middleware/permission.middleware";
import { Permission } from "../generated";
import { agentTransitPaymentController } from "../controllers/agent-transit-payment.controller";
import agentTransitController from "../controllers/agent-transit.controller";
import { upload } from "../middleware/upload";
import agentTransitDocumentController from "../controllers/agent-transit-document.controller";


const router = Router();

router.use(authenticate);

// Payments: only users explicitly granted payment permissions can record payments.
router.get(
  "/items/:itemId/payments",
  requirePermission(Permission.VIEW_AGENT_TRANSIT_PAYMENTS),
  agentTransitPaymentController.findPayments,
);

router.post(
  "/items/:itemId/payments",
  requirePermission(Permission.MANAGE_AGENT_TRANSIT_PAYMENTS),
  agentTransitPaymentController.createPayment,
);

// Edit request review routes must be registered before the /:id route.
// ADMIN-only: service enforces the role after authentication.
router.patch(
  "/edit-requests/:requestId/review",
  agentTransitController.reviewItemEditRequest,
);

router.post(
  "/items/:itemId/edit-requests",
  requirePermission(Permission.REQUEST_AGENT_TRANSIT_ITEM_EDIT),
  agentTransitController.requestItemEdit,
);

// ADMIN-only: agents and staff cannot edit an item after it is submitted.
router.patch(
  "/items/:itemId",
  agentTransitController.updateItem,
);

// ADMIN-only: service records the manual lock event and actor.
router.patch(
  "/items/:itemId/lock",
  agentTransitController.lockItem,
);

// ADMIN-only: service records the manual unlock event and actor.
router.patch(
  "/items/:itemId/unlock",
  agentTransitController.unlockItem,
);

// ADMIN-only: service requires the item to be unlocked before deletion.
router.delete(
  "/items/:itemId",
  agentTransitController.deleteItem,
);

// Parent transit records.
router.post(
  "/",
  requirePermission(Permission.CREATE_AGENT_TRANSIT),
  agentTransitController.create,
);

router.get("/", agentTransitController.findAll);

router.get("/:id", agentTransitController.findOne);

router.post(
  "/:id/items",
  requirePermission(Permission.CREATE_AGENT_TRANSIT_ITEM),
  agentTransitController.addItem,
);

router.patch(
  "/:id",
  requirePermission(Permission.EDIT_AGENT_TRANSIT),
  agentTransitController.update,
);

// ADMIN-only: service protects deletion of the parent transit record.
router.delete(
  "/:id",
  agentTransitController.delete,
);

router.post(
  "/:id/documents",
  requirePermission(Permission.UPLOAD_AGENT_TRANSIT_DOCUMENT),
  upload.single("file"),
  agentTransitDocumentController.uploadParentDocument,
);

router.post(
  "/items/:itemId/documents",
  requirePermission(Permission.UPLOAD_AGENT_TRANSIT_DOCUMENT),
  upload.single("file"),
  agentTransitDocumentController.uploadItemDocument,
);

export default router;
