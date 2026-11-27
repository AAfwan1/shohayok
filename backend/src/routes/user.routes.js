
import { Router } from "express";
import {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
} from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/me", requireAuth, getMyProfile);
router.patch("/me/profile", requireAuth, updateMyProfile);
router.get("/:id", getPublicProfile);

export default router;
