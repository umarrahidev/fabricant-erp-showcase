import User from "../models/user.model.js";
import Role from "../models/role.model.js";
import logger from "../utils/logger.util.js";
import Profile from "../models/profile.model.js";
import Shop from "../models/shop.model.js";
import bcrypt from "bcrypt";

// -------------------------------------
// 🟢 Get all staff
// -------------------------------------
export const getAllStaff = async (req, res) => {
  try {
    const whereClause = req.shopFilter || {};
    // Staff are role_id = 2, so also filter by role if needed, or rely on filter later.
    // user model has role_id column.
    whereClause.role_id = 2; // only fetch STAFF

    const users = await User.findAll({
      where: whereClause,
      include: [{ model: Role, attributes: ["id", "name", "created_at"] }],
      order: [["created_at", "DESC"]],
      attributes: [
        "id",
        "name",
        "email",
        "phone_number",
        "created_at",
        "shop_id",
        "status",
      ],
    });

    res.json({
      staff: users,
    });
  } catch (error) {
    logger.error("Get all staff error:", error);
    res.status(500).json({ error: "Failed to load staff" });
  }
};

// -------------------------------------
// 🟢 Get staff by ID
// -------------------------------------
export const getStaffById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { include: [Role] });
    // Also secure this with shop filter if admin provided it? Admin has access anyway.
    if (!user || user.Role?.name !== "staff") {
      return res.status(404).json({ error: "Staff not found" });
    }

    // Optional: check if shopFilter restricts logic
    if (req.shopFilter?.shop_id && user.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({ error: "Forbidden. Outside shop scope." });
    }

    res.json({ staff: user });
  } catch (error) {
    logger.error("Get staff by ID error:", error);
    res.status(500).json({ error: "Failed to load staff" });
  }
};

// -------------------------------------
// 🟢 Create staff
// -------------------------------------
export const createStaff = async (req, res) => {
  const { name, email, phone_number, password, shop_id } = req.body;

  // Validation
  if (!name || !email || !phone_number || !password || !shop_id) {
    return res.status(400).json({
      success: false,
      message: "Missing required fields",
      required: ["name", "email", "phone_number", "password", "shop_id"]
    });
  }

  try {
    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: "Email already exists." 
      });
    }

    // Check if phone number exists
    const existingPhoneNumber = await User.findOne({ where: { phone_number } });
    if (existingPhoneNumber) {
      return res.status(400).json({ 
        success: false,
        message: "Phone number already exists." 
      });
    }

    // Check if shop exists
    const existingShop = await Shop.findOne({ where: { id: shop_id } });
    if (!existingShop) {
      return res.status(404).json({ 
        success: false,
        message: "Shop not found.",
        shop_id: shop_id
      });
    }

    // // Check if shop is already assigned to another staff member
    // const existingStaffWithShop = await User.findOne({
    //   where: { 
    //     shop_id: shop_id,
    //     role_id: 2 // STAFF role_id
    //   }
    // });

    // if (existingStaffWithShop) {
    //   return res.status(400).json({ 
    //     success: false,
    //     message: "Shop is already assigned to another staff member.",
    //     data: {
    //       shop_id: shop_id,
    //       shop_name: existingShop.name,
    //       assigned_staff: {
    //         id: existingStaffWithShop.id,
    //         name: existingStaffWithShop.name,
    //         email: existingStaffWithShop.email,
    //         phone: existingStaffWithShop.phone_number
    //       }
    //     }
    //   });
    // }

    // Create staff
    const emailNormalized = email.trim().toLowerCase();
    const staffRole = await Role.findOne({ where: { name: "STAFF" } });
    const hashedPassword = await bcrypt.hash(password, 10);

    const staffData = await User.create({
      role_id: staffRole ? staffRole.id : 2,
      shop_id: shop_id,
      name,
      email: emailNormalized,
      phone_number,
      password: hashedPassword,
      status: true
    });

    // Create profile
    await Profile.create({
      user_id: staffData.id,
      name: staffData.name,
      email: staffData.email,
      phone_number: staffData.phone_number,
    });

    res.status(201).json({
      success: true,
      message: "Staff created successfully",
      staff: {
        id: staffData.id,
        name: staffData.name,
        email: staffData.email,
        phone_number: staffData.phone_number,
        shop_id: staffData.shop_id,
        role_id: staffData.role_id,
        status: staffData.status
      }
    });

  } catch (e) {
    logger.error("Create staff error:", e);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? e.message : undefined
    });
  }
};

// -------------------------------------
// 🟢 Update staff
// -------------------------------------
export const updateStaff = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone_number, shop_id, status } = req.body;
  if (!id || !name || !email || !phone_number) {
    return res
      .status(400)
      .json({ error: "ID, name, email and phone number are required." });
  }
  try {
    const staff = await User.findByPk(id);
    if (!staff) {
      return res.status(404).json({ error: "Staff not found" });
    }

    // Check filter limits
    if (req.shopFilter?.shop_id && staff.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({ error: "Forbidden. Outside shop scope." });
    }

    await staff.update({
      name,
      email,
      phone_number,
      shop_id: shop_id || staff.shop_id,
      status: status !== undefined ? status : staff.status, // Update status if provided, otherwise keep current value
    });

    // Also update profile
    await Profile.update({
      name,
      email,
      phone_number
    }, { where: { user_id: id } });

    res.json({
      success: true,
      message: "Staff updated successfully",
      staff: {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        phone_number: staff.phone_number,
        shop_id: staff.shop_id,
        role_id: staff.role_id,
        status: staff.status
      }
    });
  } catch (e) {
    logger.error("Update staff error:", e);
    res.status(400).json({ error: "Failed to update staff." });
  }
};

// -------------------------------------
// 🟢 Delete staff
// -------------------------------------
export const deleteStaff = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { include: [Role] });
    if (!user || user.Role?.name !== "STAFF") {
      return res.status(404).json({ error: "Staff not found" });
    }
    await user.destroy();
    await Profile.destroy({ where: { user_id: req.params.id } });
    res.json({ message: "Staff has been deleted." });
  } catch (e) {
    logger.error("Delete staff error:", e);
    res.status(500).json({ error: "Failed to delete staff." });
  }
};
