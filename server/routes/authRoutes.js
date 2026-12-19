import express from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  googleLogin,
  linkGoogleAccount,
  forgotPassword,
  resetPassword,
  logout,
  getMe,
  updateProfile
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
const googleLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many Google authentication attempts. Try again later." }
});
const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many sign-in attempts. Try again later." }
});
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many password reset attempts. Try again later." }
});

router.post("/register", credentialsLimiter, register);
router.post("/login", credentialsLimiter, login);
router.post("/google", googleLimiter, googleLogin);
router.post("/google/link", authMiddleware, googleLimiter, linkGoogleAccount);
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password/:token", passwordResetLimiter, resetPassword);
router.post("/logout", authMiddleware, logout);
router.get("/me", authMiddleware, getMe);
router.patch("/profile", authMiddleware, updateProfile);

export default router;
