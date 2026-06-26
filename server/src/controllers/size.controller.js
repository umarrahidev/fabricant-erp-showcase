import { Size } from "../models/associations.model.js";

// -------------------------------------
// Create Size
// -------------------------------------
export const createSize = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });
    }
    const size = await Size.create({ 
      name,
    });
    return res
      .status(201)
      .json({ success: true, message: "Size created", size });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to create size" });
  }
};

// -------------------------------------
// Get All Sizes
// -------------------------------------
export const getSizes = async (req, res) => {
  try {
    const sizes = await Size.findAll();
    return res
      .status(200)
      .json({ success: true, message: "Sizes retrieved", sizes });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve sizes" });
  }
};

// -------------------------------------
// Get Size by ID
// -------------------------------------
export const getSizeById = async (req, res) => {
  try {
    const { id } = req.params;
    const size = await Size.findByPk(id);
    if (!size) {
      return res
        .status(404)
        .json({ success: false, message: "Size not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Size retrieved", size });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve size" });
  }
};

// -------------------------------------
// Update Size
// -------------------------------------
export const updateSize = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const size = await Size.findByPk(id);
    if (!size) {
      return res
        .status(404)
        .json({ success: false, message: "Size not found" });
    }

    size.name = name || size.name;
    await size.save();

    return res
      .status(200)
      .json({ success: true, message: "Size updated", size });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update size" });
  }
};

// -------------------------------------
// Delete Size
// -------------------------------------
export const deleteSize = async (req, res) => {
  try {
    const { id } = req.params;
    const size = await Size.findByPk(id);
    if (!size) {
      return res
        .status(404)
        .json({ success: false, message: "Size not found" });
    }

    await size.destroy();
    return res.status(200).json({ success: true, message: "Size deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete size" });
  }
};
