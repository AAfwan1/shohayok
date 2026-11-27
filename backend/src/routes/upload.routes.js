import { Router } from "express";

import { requireAuth } from "../middleware/auth.middleware.js";
import { createProfileImageUpload } from "../controllers/upload.controller.js";

const router = Router();

router.post(
  "/profile-image",
  requireAuth,
  createProfileImageUpload
);

export default router;