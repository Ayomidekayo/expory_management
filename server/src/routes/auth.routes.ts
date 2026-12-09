import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import authenticate from "../middleware/auth.middleware";

const router = Router();

// General account registration and login.
router.post("/register", AuthController.register);
router.post("/login", AuthController.login);

// Role-specific public registration and login portals.
// The services force the role server-side; clients cannot choose it.
router.post("/register/exporter", AuthController.registerExporter);
router.post("/login/exporter", AuthController.loginExporter);
router.post("/register/agent", AuthController.registerAgent);
router.post("/login/agent", AuthController.loginAgent);

router.get("/me", authenticate, AuthController.me);

export default router;
