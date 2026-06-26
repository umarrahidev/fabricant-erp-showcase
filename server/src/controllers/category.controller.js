import { Category } from "../models/associations.model.js";

// -------------------------------------
// Create Category
// -------------------------------------
export const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });
    }

    const existingCategory = await Category.findOne({ where: { name: name } });
    if (existingCategory) {
      return res
        .status(400)
        .json({ success: false, message: "Category already exists" });
    }
    const category = await Category.create({ 
      name, 
      description,
    });
    return res
      .status(201)
      .json({ success: true, message: "Category created", category });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to create category" });
  }
};

// -------------------------------------
// Get All Categories
// -------------------------------------
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.findAll({order: [["created_at", "DESC"]]});
    return res
      .status(200)
      .json({ success: true, message: "Categories retrieved", categories });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve categories" });
  }
};

// -------------------------------------
// Get Category by ID
// -------------------------------------
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Category retrieved", category });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve category" });
  }
};

// -------------------------------------
// Update Category
// -------------------------------------
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await Category.findByPk(id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    category.name = name || category.name;
    category.description = description || category.description;
    await category.save();

    return res
      .status(200)
      .json({ success: true, message: "Category updated", category });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update category" });
  }
};

// -------------------------------------
// Delete Category
// -------------------------------------
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findByPk(id);
    if (!category) {
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    }

    await category.destroy();
    return res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to delete category" });
  }
};
