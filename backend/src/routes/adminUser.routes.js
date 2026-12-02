
import { Router } from "express";
import {
  getAdminUsers,
  getAdminUserById,
  updateAdminUserRole,
} from "../controllers/adminUser.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/", getAdminUsers);
router.get("/:id", getAdminUserById);
router.patch("/:id/role", updateAdminUserRole);

export default router;
