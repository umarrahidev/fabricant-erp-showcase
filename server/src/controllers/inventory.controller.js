import { Inventory, Item } from "../models/associations.model.js";

// -------------------------------------
// Get Inventory
// -------------------------------------
export const getInventory = async (req, res) => {
  try {
    const whereClause = req.shopFilter || {};

    const inventory = await Inventory.findAll({
      where: whereClause,
      include: [
        { model: Item, attributes: ["id", "name", "unit", "base_price"], paranoid: false }
      ],
      order: [["item_id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Inventory retrieved",
      inventory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Inventory By Item ID
// -------------------------------------
export const getInventoryByProductId = async (req, res) => {
  try {
    const { itemId } = req.params;
    const whereClause = { item_id: itemId, ...req.shopFilter };
    
    const inventory = await Inventory.findOne({
      where: whereClause,
      include: [
        { model: Item, attributes: ["id", "name", "unit"], paranoid: false }
      ]
    });

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found for this item",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory retrieved",
      inventory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve inventory",
      error: error.message,
    });
  }
};
