import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { User, Shop } from "../models/associations.model.js";
import { sendForgotPassword } from "../config/mailer.js";
import logger from "../utils/logger.util.js";

// -------------------------------------
// Register
// -------------------------------------
export const register = async (req, res) => {
  try {
    const { name, email, password, phone_number, shop_id } = req.body;

    if (!name || !email || !password || !shop_id || !phone_number) {
      return res.status(400).json({
        success: false,
        message: "Name, Email, Password, Phone and Shop ID are required.",
      });
    }

    const emailNormalized = email.trim().toLowerCase();

    const userExists = await User.findOne({ where: { email: emailNormalized } });
    if (userExists) {
      return res.status(400).json({ success: false, message: "User already exists." });
    }

    const phoneExists = await User.findOne({ where: { phone_number } });
    if (phoneExists) {
      return res.status(400).json({ success: false, message: "Phone number already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: emailNormalized,
      password: hashedPassword,
      phone_number,
      shop_id,
      role_id: 2, // STAFF
      status: true,
    });

    // never send password back
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone_number: user.phone_number,
      shop_id: user.shop_id,
      role_id: user.role_id,
      status: user.status,
    };

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: safeUser,
    });
  } catch (error) {
    logger.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// -------------------------------------
// Login
// -------------------------------------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and Password are required." });
    }

    const user = await User.findOne({
      where: { email: email.trim().toLowerCase() },
      include: [{ model: Shop }],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    // 4) Block inactive
    if (!user.status) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact admin.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user.id, role_id: user.role_id, shop_id: user.shop_id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      shop: user.Shop ? { id: user.Shop.id, name: user.Shop.name } : null,
    };

    return res.status(200).json({
      success: true,
      message: "Login successfully",
      data: { token, user: userData },
    });
  } catch (error) {
    logger.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// -------------------------------------
// Me
// -------------------------------------
export const me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { include: [{ model: Shop }] });
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // optional: block if deactivated mid-session
    if (!user.status) {
      return res.status(403).json({ success: false, message: "Account deactivated" });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        shop: user.Shop ? { id: user.Shop.id, name: user.Shop.name } : null,
      },
    });
  } catch (error) {
    logger.error("Me error:", error);
    return res.status(500).json({ success: false, message: "Failed to retrieve user" });
  }
};

// ─────────────────────────────────────────
// Logout - JWT is stateless
// ─────────────────────────────────────────
export const logout = async (req, res) => {
  // client just deletes token. No server session to destroy.
  return res.json({ success: true, message: "Logout successful" });
};

// ─────────────────────────────────────────
// Forgot Password
// ─────────────────────────────────────────
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });

    if (!user || !user.status) {
      // vague response, also blocks inactive
      return res.status(200).json({
        success: true,
        message: "If this email exists, a reset code was sent.",
      });
    }

    const resetToken = crypto.randomInt(100000, 999999).toString();
    user.reset_password_token = resetToken;
    user.reset_token_expires_at = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    await sendForgotPassword(email, resetToken);

    res.status(200).json({ success: true, message: "If this email exists, a reset code was sent." });
  } catch (e) {
    logger.error("Forgot password error:", e);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};

// ─────────────────────────────────────────
// Reset Password
// ─────────────────────────────────────────
export const resetPassword = async (req, res) => {
  try {
    const { code, newPassword } = req.body;
    if (!code || !newPassword) {
      return res.status(400).json({ success: false, message: "Code and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ where: { reset_password_token: code } });
    if (!user || !user.reset_token_expires_at || user.reset_token_expires_at < new Date()) {
      return res.status(400).json({ success: false, message: "Invalid or expired code." });
    }

    if (!user.status) {
      return res.status(403).json({ success: false, message: "Account is deactivated." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.reset_password_token = null;
    user.reset_token_expires_at = null;
    await user.save();

    res.status(200).json({ success: true, message: "Password reset successfully." });
  } catch (e) {
    logger.error("Reset password error:", e);
    res.status(500).json({ success: false, error: "Something went wrong" });
  }
};