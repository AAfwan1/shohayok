
import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  createWithdrawal,
  getMyWithdrawals,
  getAdminWithdrawals,
  updateWithdrawalStatus,
} from "../controllers/withdrawal.controller.js";
import { requireModeratorOrAdmin } from "../middleware/role.middleware.js";

const router = Router();

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required.",
    });
  }
  next();
};

router.post("/", requireAuth, createWithdrawal);
router.get("/mine", requireAuth, getMyWithdrawals);

router.get("/admin", requireAuth, requireModeratorOrAdmin, getAdminWithdrawals);
router.patch("/:id/status", requireAuth, requireModeratorOrAdmin, updateWithdrawalStatus);

export default router;
