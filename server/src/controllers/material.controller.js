import { Material } from "../models/associations.model.js";

// -------------------------------------
// Create Material
// -------------------------------------
export const createMaterial = async (req, res) => {
  try {
    const { name, unit, cost_per_unit } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required.",
      });
    }

    const material = await Material.create({
      name,
      unit,
      cost_per_unit,
      created_by: req.user.id,
      updated_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Material created successfully",
      material,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create material",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get All Materials
// -------------------------------------
export const getMaterials = async (req, res) => {
  try {
    const materials = await Material.findAll({
      order: [["name", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Materials retrieved",
      materials,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve materials",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Material by ID
// -------------------------------------
export const getMaterialById = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Material retrieved",
      material,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve material",
      error: error.message,
    });
  }
};

// -------------------------------------
// Update Material
// -------------------------------------
export const updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, unit, cost_per_unit, stock_quantity } = req.body;

    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found",
      });
    }

    material.name = name || material.name;
    material.unit = unit || material.unit;
    material.cost_per_unit =
      cost_per_unit !== undefined ? cost_per_unit : material.cost_per_unit;
    material.stock_quantity =
      stock_quantity !== undefined ? stock_quantity : material.stock_quantity;
    material.updated_by = req.user.id;

    await material.save();

    return res.status(200).json({
      success: true,
      message: "Material updated successfully",
      material,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update material",
      error: error.message,
    });
  }
};

// -------------------------------------
// Delete Material
// -------------------------------------
export const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found",
      });
    }

    await material.destroy();

    return res.status(200).json({
      success: true,
      message: "Material deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete material",
      error: error.message,
    });
  }
};
