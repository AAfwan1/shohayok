import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware.js";
import {
  getDonationSummary,
  getReceivedDonations,
  getDonationById,
  getAdminDonations,
} from "../controllers/donation.controller.js";
import { requireModeratorOrAdmin } from "../middleware/role.middleware.js";

const router = Router();

router.get("/summary", requireAuth, getDonationSummary);
router.get("/received", requireAuth, getReceivedDonations);

// Keep this before /:id
router.get("/admin", requireAuth, requireModeratorOrAdmin, getAdminDonations);

router.get("/:id", requireAuth, getDonationById);

export default router;