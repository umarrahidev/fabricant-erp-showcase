// server\src\controllers\profile-controller.js
import bcrypt from "bcrypt";
import { Profile, User, Role, Shop } from "../models/associations.model.js";

// -------------------------------------
// 🟢 Get the profile info
// -------------------------------------
export const getProfileInfo = async (req, res) => {
  try {
    // 1. Fetch User with Role and Shop details
    let dbUser = await User.findByPk(req.user.id, {
      include: [
        { 
          model: Role, 
          attributes: ["id", "name"] // Fetch both ID and Name for Role
        },
        { 
          model: Shop, 
          attributes: ["id", "name"], // Fetch both ID and Name for Shop
          required: false // Use left join in case user doesn't have a shop yet
        }
      ],
    });

    if (!dbUser) return res.status(404).json({ message: "User not found" });

    // 2. Find or Create Profile
    let profile = await Profile.findOne({
      where: { user_id: req.user.id },
    });

    if (!profile) {
      profile = await Profile.create({
        user_id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        phone_number: dbUser.phone_number,
      });
    }

    // 3. Construct Response Object
    res.json({
      message: "Profile fetched successfully!",
      user: {
        id: dbUser.id,
        profile_id: profile.id,
        
        // Personal Info
        name: profile.name || dbUser.name,
        email: profile.email || dbUser.email,
        phone_number: profile.phone_number || dbUser.phone_number,
        profile_picture: profile.profile_picture,
        
        // Role Info (ID + Name)
        role_id: dbUser.Role?.id || dbUser.role_id,
        role_name: dbUser.Role?.name || (dbUser.role_id === 1 ? "ADMIN" : "STAFF"),
        
        // Shop Info (ID + Name)
        shop_id: dbUser.Shop?.id || dbUser.shop_id,
        shop_name: dbUser.Shop?.name || null,
        
        // Timestamps
        created_at: profile.createdAt,
        updated_at: profile.updatedAt,
      },
    });
    
    console.log("Profile fetched successfully for user:", dbUser.id);

  } catch (err) {
    console.error("Profile fetch failed!", err);
    res.status(500).json({ error: err.message });
  }
};

// -------------------------------------
// 🟢 Update the profile info
// -------------------------------------
export const updateProfileInfo = async (req, res) => {
  try {
    const { name, email, phone_number } = req.body;

    let dbUser = await User.findByPk(req.user.id);
    if (!dbUser) return res.status(404).json({ message: "User not found" });

    let profile = await Profile.findOne({ where: { user_id: req.user.id } });
    if (!profile) {
      profile = await Profile.create({
        user_id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        phone_number: dbUser.phone_number,
      });
    }

    if (name) profile.name = name; // Update Profile name
    if (phone_number) profile.phone_number = phone_number; // Update Profile phone_number
    // if (email) profile.email = email; // Might need separate verification flow

    await profile.save(); // Save Profile changes

    // Sync with User model
    let userUpdated = false;
    if (name && dbUser.name !== name) {
      dbUser.name = name;
      userUpdated = true;
    }
    if (phone_number && dbUser.phone_number !== phone_number) {
      dbUser.phone_number = phone_number;
      userUpdated = true;
    }
    if (userUpdated) await dbUser.save();

    res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: dbUser.id,
        profile_id: profile.id,
        name: profile.name,
        email: profile.email || dbUser.email,
        phone_number: profile.phone_number,
        profile_picture: profile.profile_picture,
        role_id: dbUser.role_id,
        shop_id: dbUser.shop_id,
        role: req.user.role || (dbUser.role_id === 1 ? "ADMIN" : "STAFF"),
        created_at: profile.createdAt,
        updated_at: profile.updatedAt,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -------------------------------------
// 🟢 Update the profile picture
// -------------------------------------
export const updateProfilePicture = async (req, res) => {
  try {
    const user = await Profile.findOne({ where: { user_id: req.user.id } });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // ✅ Correct path (IMPORTANT)
    const filePath = `profiles/${req.file.filename}`;

    // Save in DB
    user.profile_picture = filePath;
    await user.save();

    res.status(200).json({
      message: "Profile picture updated successfully",
      profile_picture: filePath,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// -------------------------------------
// 🟢 Change password
// -------------------------------------
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({
        message: "Both current and new passwords are required",
      });

    // ✅ Password is included by default because there are no defaultScopes hiding it
    const user = await User.findByPk(req.user.id);

    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch)
      return res.status(400).json({
        message: "Current password is incorrect",
      });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({
      message: "✅ Password updated successfully!",
    });
  } catch (err) {
    console.log("Error changing password:", err);
    res.status(500).json({ error: err.message });
  }
};
