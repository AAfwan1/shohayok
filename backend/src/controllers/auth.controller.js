
import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../utils/sendEmail.js";
import { verificationEmailTemplate } from "../utils/emailTemplates.js";

const GENERIC_REGISTER_ERROR =
  "Unable to create your account with the information provided. Please review your details or try again.";

const GENERIC_LOGIN_ERROR =
  "Invalid credentials. Please check your details and try again.";

const GENERIC_VERIFY_ERROR =
  "Unable to verify your request. Please check the code and try again.";

const GENERIC_RESET_ERROR =
  "Unable to reset your password. Please check your details and try again.";

const generateCode = () =>
  crypto.randomInt(100000, 1000000).toString();

const hashCode = (code) =>
  crypto.createHash("sha256").update(code).digest("hex");

const isValidCodeHash = (code, storedHash) => {
  if (!storedHash || !/^[a-f0-9]{64}$/i.test(storedHash)) {
    return false;
  }

  const submittedHash = Buffer.from(hashCode(code), "hex");
  const savedHash = Buffer.from(storedHash, "hex");

  return (
    submittedHash.length === savedHash.length &&
    crypto.timingSafeEqual(submittedHash, savedHash)
  );
};

const createToken = (userId) =>
  jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const clearAuthCookie = (res) => {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie("shohayok_token", options);
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { fullName, username, email, phone, password } = req.body || {};

    if (
      typeof fullName !== "string" ||
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: GENERIC_REGISTER_ERROR,
      });
    }

    const cleanName = fullName.trim();
    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (
      !cleanName ||
      cleanName.length > 100 ||
      !/^[a-z0-9_]{3,20}$/.test(cleanUsername) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanPhone.length < 7 ||
      cleanPhone.length > 20 ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: GENERIC_REGISTER_ERROR,
      });
    }

    // Do not reveal which field is already registered.
    const existingUser = await User.findOne({
      $or: [
        { username: cleanUsername },
        { email: cleanEmail },
        { phone: cleanPhone },
      ],
    }).select("_id");

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: GENERIC_REGISTER_ERROR,
      });
    }

    const code = generateCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      fullName: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      phone: cleanPhone,
      password,
      emailVerified: false,
      emailVerificationCode: hashCode(code),
      emailVerificationExpires: expiresAt,
      verificationExpiresAt: expiresAt,
      role: "user",
    });

    try {
      await sendEmail({
        to: cleanEmail,
        ...verificationEmailTemplate(code),
      });
    } catch (emailError) {
      console.error("Registration email delivery failed:", emailError.message);
      await User.deleteOne({ _id: user._id });

      return res.status(500).json({
        success: false,
        message: "Unable to process your request right now. Please try again later.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "If your information can be registered, a verification email will be sent.",
      data: {
        expiresIn: 600,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    // Handles duplicate-key race conditions without exposing the field.
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: GENERIC_REGISTER_ERROR,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
};

// VERIFY EMAIL
export const verifyEmail = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const code =
      typeof req.body?.code === "string"
        ? req.body.code.trim()
        : "";

    if (!email || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: GENERIC_VERIFY_ERROR,
      });
    }

    const user = await User.findOne({ email }).select(
      "+emailVerificationCode +emailVerificationExpires +verificationExpiresAt"
    );

    if (!user) {
      return res.status(400).json({
        success: false,
        message: GENERIC_VERIFY_ERROR,
      });
    }

    // Same public response for an already-verified account.
    if (user.emailVerified) {
      return res.status(200).json({
        success: true,
        message: "Verification completed.",
      });
    }

    const now = Date.now();

    if (
      !user.emailVerificationCode ||
      !user.emailVerificationExpires ||
      !user.verificationExpiresAt ||
      user.emailVerificationExpires.getTime() <= now ||
      user.verificationExpiresAt.getTime() <= now ||
      !isValidCodeHash(code, user.emailVerificationCode)
    ) {
      return res.status(400).json({
        success: false,
        message: GENERIC_VERIFY_ERROR,
      });
    }

    user.emailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationExpires = undefined;
    user.verificationExpiresAt = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Verification completed.",
    });
  } catch (error) {
    console.error("Email verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const identifier =
      typeof req.body?.identifier === "string"
        ? req.body.identifier.trim()
        : "";

    const password =
      typeof req.body?.password === "string"
        ? req.body.password
        : "";

    if (!identifier || !password || password.length > 72) {
      return res.status(401).json({
        success: false,
        message: GENERIC_LOGIN_ERROR,
      });
    }

    const normalized = identifier.toLowerCase();

    const user = await User.findOne({
      $or: [
        { email: normalized },
        { username: normalized },
        { phone: identifier },
      ],
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: GENERIC_LOGIN_ERROR,
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches || !user.emailVerified) {
      return res.status(401).json({
        success: false,
        message: GENERIC_LOGIN_ERROR,
      });
    }

    const token = createToken(user._id);

    res.cookie("shohayok_token", token, cookieOptions());

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        user: user.toJSON(),
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  const genericResponse = {
    success: true,
    message:
      "If an eligible account matches the information provided, password recovery instructions will be sent.",
  };

  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(200).json(genericResponse);
    }

    const user = await User.findOne({
      email,
      emailVerified: true,
    });

    // Do not disclose whether an account exists.
    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const code = generateCode();

    user.passwordResetCode = hashCode(code);
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your Shohayok password",
        textContent: `Your Shohayok password reset code is ${code}. It expires in 10 minutes.`,
        htmlContent: `
          <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:30px;color:#153b29;">
            <h2>Password reset</h2>
            <p>Use this code to reset your Shohayok password.</p>
            <div style="background:#f0f7f2;padding:20px;text-align:center;border-radius:10px;">
              <h1 style="letter-spacing:8px;color:#176b45;">${code}</h1>
            </div>
            <p>This code expires in 10 minutes.</p>
            <p>If you did not request a password reset, you can ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("Password reset email failed:", emailError.message);

      user.passwordResetCode = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(200).json(genericResponse);
  }
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const code =
      typeof req.body?.code === "string"
        ? req.body.code.trim()
        : "";

    const password =
      typeof req.body?.password === "string"
        ? req.body.password
        : "";

    if (
      !email ||
      !/^\d{6}$/.test(code) ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: GENERIC_RESET_ERROR,
      });
    }

    const user = await User.findOne({ email }).select(
      "+passwordResetCode +passwordResetExpires"
    );

    if (
      !user ||
      !user.emailVerified ||
      !user.passwordResetCode ||
      !user.passwordResetExpires ||
      user.passwordResetExpires.getTime() <= Date.now() ||
      !isValidCodeHash(code, user.passwordResetCode)
    ) {
      return res.status(400).json({
        success: false,
        message: GENERIC_RESET_ERROR,
      });
    }

    user.password = password;
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    // Revoke the current browser's authentication cookie.
    clearAuthCookie(res);

    return res.status(200).json({
      success: true,
      message: "Password reset completed. Please sign in again.",
    });
  } catch (error) {
    console.error("Password reset error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
};

// LOGOUT
export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

// GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      clearAuthCookie(res);

      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    return res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Get current user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to process your request right now. Please try again later.",
    });
  }
};
