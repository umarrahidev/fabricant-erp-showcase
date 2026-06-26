// server/src/controllers/shop.controller.js
import { Shop, User } from "../models/associations.model.js";


// -------------------------------------
// Create Shop
// -------------------------------------
export const createShop = async (req, res) => {
  try {
    const { name, location, image_url, status } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Shop name is required.",
      });
    }

    const shop = await Shop.create({ 
      name, 
      location, 
      image_url,
      status: status !== undefined ? status : true
    });

    return res.status(201).json({
      success: true,
      message: "Shop created successfully",
      shop,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create shop",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get All Shops
// -------------------------------------
export const getShops = async (req, res) => {
  try {
    const shops = await Shop.findAll({
      include: [
        {
          model: User,
          attributes: ['id', 'name'],
          where: { role_id: 2 }, // Staff only
          required: false
        }
      ]
    });
    return res.status(200).json({
      success: true,
      message: "Shops retrieved successfully",
      shops,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve shops",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Shop by ID
// -------------------------------------
export const getShopById = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByPk(id);

    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Shop retrieved", shop });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve shop" });
  }
};

// -------------------------------------
// Update Shop
// -------------------------------------
export const updateShop = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, image_url, status } = req.body;

    const shop = await Shop.findByPk(id);
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    await shop.update({ 
      name: name !== undefined ? name : shop.name, 
      location: location !== undefined ? location : shop.location, 
      image_url: image_url !== undefined ? image_url : shop.image_url,
      status: status !== undefined ? status : shop.status
    });

    // Sync the shop's status to all linked staff/users
    if (status !== undefined) {
      await User.update({ status: status }, { where: { shop_id: id } });
    }

    return res
      .status(200)
      .json({ success: true, message: "Shop updated successfully", shop });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update shop" });
  }
};

// -------------------------------------
// Delete Shop
// -------------------------------------
export const deleteShop = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await Shop.findByPk(id);
    if (!shop) {
      return res
        .status(404)
        .json({ success: false, message: "Shop not found" });
    }

    await shop.destroy();
    return res
      .status(200)
      .json({ success: true, message: "Shop deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete shop" });
  }
};
