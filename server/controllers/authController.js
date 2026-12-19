import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import { isValidEmail } from "../utils/validators.js";
import { sendEmailIfConfigured } from "../services/emailService.js";

let googleClient;

const getGoogleClient = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) return null;
  if (!googleClient) googleClient = new OAuth2Client(clientId);
  return { client: googleClient, clientId };
};

const signToken = (user, rememberMe = false) => jwt.sign(
  { id: user._id.toString(), email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: rememberMe ? (process.env.JWT_REMEMBER_EXPIRES_IN || "30d") : (process.env.JWT_EXPIRES_IN || "1d") }
);

const setAuthCookie = (res, token, rememberMe = false) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000,
    path: "/"
  });
};

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  authProvider: user.authProvider || "local",
  googleLinked: Boolean(user.googleId),
  profilePicture: user.profilePicture || ""
});

const authSuccess = (res, user, { status = 200, message = "Login successful", rememberMe = false } = {}) => {
  const token = signToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  return res.status(status).json({ success: true, message, data: { user: serializeUser(user) } });
};

const publicBaseUrl = () => (process.env.APP_URL || process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")[0].trim().replace(/\/+$/, "");

const verifyGoogleCredential = async (credential) => {
  const configured = getGoogleClient();
  if (!configured) return { error: "Google sign-in is not configured on the server.", status: 503 };
  if (typeof credential !== "string" || credential.length < 20 || credential.length > 10000) {
    return { error: "A valid Google credential is required.", status: 400 };
  }

  let payload;
  try {
    const ticket = await configured.client.verifyIdToken({
      idToken: credential,
      audience: configured.clientId
    });
    payload = ticket.getPayload();
  } catch (error) {
    const unavailableCodes = new Set(["ECONNRESET", "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT"]);
    const unavailable = unavailableCodes.has(error?.code);
    console.warn("Google ID token verification failed.", { code: error?.code || error?.name || "unknown" });
    return {
      error: unavailable ? "Google sign-in is temporarily unavailable. Please try again." : "The Google credential is invalid or expired.",
      status: unavailable ? 503 : 401
    };
  }

  const validIssuer = payload?.iss === "accounts.google.com" || payload?.iss === "https://accounts.google.com";
  const email = payload?.email?.trim().toLowerCase();
  if (!payload?.sub || !validIssuer || payload.email_verified !== true || !isValidEmail(email)) {
    return { error: "Google did not return a verified email for this account.", status: 401 };
  }
  return { payload: { ...payload, email } };
};

export const register = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    if (!name || name.length < 2) throw new Error("Name must be at least 2 characters");
    if (!isValidEmail(email)) throw new Error("Enter a valid email address");
    if (typeof password !== "string" || password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }
    const existing = await User.findOne({ email });
    if (existing) {
      res.status(409);
      throw new Error("An account with this email already exists");
    }
    const user = await User.create({
      name,
      email,
      authProvider: "local",
      password: await bcrypt.hash(password, 12)
    });
    authSuccess(res, user, { status: 201, message: "Registration successful" });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    if (!isValidEmail(email) || !password) throw new Error("Email and password are required");
    const user = await User.findOne({ email }).select("+password");
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      res.status(401);
      throw new Error(user && !user.password ? "Use Google to sign in to this account." : "Invalid email or password");
    }
    authSuccess(res, user, { rememberMe: req.body.rememberMe === true });
  } catch (error) {
    next(error);
  }
};

export const googleLogin = async (req, res, next) => {
  try {
    const verification = await verifyGoogleCredential(req.body.credential);
    if (verification.error) {
      return res.status(verification.status).json({ success: false, message: verification.error });
    }

    const { sub: googleId, email, name, picture } = verification.payload;
    let user = await User.findOne({ googleId });
    if (!user) {
      const emailOwner = await User.findOne({ email });
      if (emailOwner) {
        return res.status(409).json({
          success: false,
          code: "GOOGLE_LINK_REQUIRED",
          message: "An account with this email already exists. Sign in to it first, then link Google from Settings."
        });
      }

      try {
        user = await User.create({
          name: name?.trim() || email.split("@")[0],
          email,
          googleId,
          authProvider: "google",
          profilePicture: typeof picture === "string" && picture.startsWith("https://") ? picture : ""
        });
      } catch (error) {
        if (error?.code !== 11000) throw error;
        // A simultaneous first sign-in may have created this same Google account.
        user = await User.findOne({ googleId });
        if (!user) {
          return res.status(409).json({
            success: false,
            message: "An account with this email already exists. Sign in to it first, then link Google from Settings."
          });
        }
      }
    }

    authSuccess(res, user, { rememberMe: req.body.rememberMe === true });
  } catch (error) {
    next(error);
  }
};

export const linkGoogleAccount = async (req, res, next) => {
  try {
    const verification = await verifyGoogleCredential(req.body.credential);
    if (verification.error) {
      return res.status(verification.status).json({ success: false, message: verification.error });
    }

    const user = await User.findById(req.user.id).select("+password");
    if (!user) return res.status(404).json({ success: false, message: "PricePulse account not found." });
    if (user.email.toLowerCase() !== verification.payload.email) {
      return res.status(403).json({ success: false, message: "Sign in with the Google account that uses this PricePulse email." });
    }

    const existingGoogleUser = await User.findOne({ googleId: verification.payload.sub });
    if (existingGoogleUser && existingGoogleUser._id.toString() !== user._id.toString()) {
      return res.status(409).json({ success: false, message: "That Google account is already linked to another PricePulse account." });
    }

    try {
      const update = {
        googleId: verification.payload.sub,
        authProvider: user.password ? "both" : "google"
      };
      if (!user.profilePicture && typeof verification.payload.picture === "string" && verification.payload.picture.startsWith("https://")) {
        update.profilePicture = verification.payload.picture;
      }
      const updatedUser = await User.findOneAndUpdate(
        { _id: user._id, $or: [{ googleId: { $exists: false } }, { googleId: verification.payload.sub }] },
        { $set: update },
        { new: true, runValidators: true }
      );
      if (!updatedUser) return res.status(409).json({ success: false, message: "A different Google account is already linked." });
      return res.json({ success: true, message: "Google account linked.", data: { user: serializeUser(updatedUser) } });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({ success: false, message: "That Google account is already linked to another PricePulse account." });
      }
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const genericResponse = {
      success: true,
      message: "If an account can reset its password, a reset link will be sent to that email address."
    };
    if (!isValidEmail(email)) return res.json(genericResponse);

    const user = await User.findOne({ email }).select("+password");
    if (!user?.password) return res.json(genericResponse);

    const resetToken = randomBytes(32).toString("hex");
    user.resetPasswordTokenHash = createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${publicBaseUrl()}/reset-password/${resetToken}`;
    await sendEmailIfConfigured({
      to: user.email,
      subject: "Reset your PricePulse password",
      text: `We received a request to reset your PricePulse password. Use this link within one hour: ${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;background:#080d0b;color:#f9fafb;padding:32px"><div style="max-width:560px;margin:auto;padding:28px;background:#101714;border:1px solid #202a25;border-radius:16px"><h1 style="font-size:23px">Reset your PricePulse password</h1><p style="color:#b5c0b9;line-height:1.6">We received a request to reset your password. This link expires in one hour.</p><p><a href="${resetUrl}" style="display:inline-block;padding:12px 18px;border-radius:9px;background:#10b981;color:#042016;text-decoration:none;font-weight:bold">Reset Password</a></p><p style="color:#8f9c94;font-size:12px">If you did not request this, you can ignore this email.</p></div></div>`
    });
    return res.json(genericResponse);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const password = req.body.password;
    const token = req.params.token;
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    }
    if (typeof token !== "string" || token.length !== 64) {
      return res.status(400).json({ success: false, message: "This password reset link is invalid or expired." });
    }
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() }
    }).select("+password +resetPasswordTokenHash +resetPasswordExpires");
    if (!user?.password) {
      return res.status(400).json({ success: false, message: "This password reset link is invalid or expired." });
    }
    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return res.json({ success: true, message: "Password reset successful. You can now sign in." });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token", { path: "/" });
  res.json({ success: true, message: "Logged out successfully", data: {} });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    res.json({ success: true, message: "Profile retrieved", data: { user: serializeUser(user) } });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    if (!name || name.length < 2) throw new Error("Name must be at least 2 characters");
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true, runValidators: true }
    );
    res.json({ success: true, message: "Profile updated", data: { user: serializeUser(user) } });
  } catch (error) {
    next(error);
  }
};
