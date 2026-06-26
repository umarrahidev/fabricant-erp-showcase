import { Item, Category, Size } from "../models/associations.model.js";

// -------------------------------------
// Create Item
// -------------------------------------
export const createItem = async (req, res) => {
  try {
    const { name, category_id, size_id, unit, base_price, description } = req.body;

    if (!name || isNaN(base_price)) {
      return res.status(400).json({
        success: false,
        message: "Name and Base Price are required.",
      });
    }

    const item = await Item.create({
      name,
      category_id,
      size_id,
      unit,
      base_price,
      description,
      created_by: req.user.id,
      updated_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Item created",
      item,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create item",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Items
// -------------------------------------
export const getItems = async (req, res) => {
  try {
    const items = await Item.findAll({
      include: [
        { model: Category, attributes: ["id", "name"] },
        { model: Size, attributes: ["id", "name"] },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Items retrieved",
      items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve items",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Item by ID
// -------------------------------------
export const getItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id, {
      include: [
        { model: Category, attributes: ["id", "name"] },
        { model: Size, attributes: ["id", "name"] },
      ],
    });

    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Item retrieved", item });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve item" });
  }
};

// -------------------------------------
// Update Item
// -------------------------------------
export const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category_id, size_id, unit, base_price, stock_quantity, description } =
      req.body;

    const item = await Item.findByPk(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    item.name = name || item.name;
    item.category_id =
      category_id !== undefined ? category_id : item.category_id;
    item.size_id = size_id !== undefined ? size_id : item.size_id;
    item.unit = unit || item.unit;
    item.base_price =
      base_price !== undefined ? base_price : item.base_price;
    item.description =
      description !== undefined ? description : item.description;
    item.updated_by = req.user.id;

    await item.save();

    return res
      .status(200)
      .json({ success: true, message: "Item updated", item });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update item" });
  }
};

// -------------------------------------
// Delete Item
// -------------------------------------
export const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }

    await item.destroy();
    return res.status(200).json({ success: true, message: "Item deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete item" });
  }
};
