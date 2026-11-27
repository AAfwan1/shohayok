
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  register,
  verifyEmail,
  login,
  forgotPassword,
  resetPassword,
  logout,
  getMe,
} from "../controllers/auth.controller.js";

import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

const createLimiter = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    },
  });

const registerLimiter = createLimiter(5);
const verifyLimiter = createLimiter(10);
const loginLimiter = createLimiter(10);
const recoveryLimiter = createLimiter(5);
const resetLimiter = createLimiter(10);

router.post("/register", registerLimiter, register);
router.post("/verify-email", verifyLimiter, verifyEmail);

router.post("/login", loginLimiter, login);
router.post("/forgot-password", recoveryLimiter, forgotPassword);
router.post("/reset-password", resetLimiter, resetPassword);

router.post("/logout", logout);
router.get("/me", requireAuth, getMe);

export default router;
