import { Expense, Shop, User } from "../models/associations.model.js";

// -------------------------------------
// Create Expense
// -------------------------------------
export const createExpense = async (req, res) => {
  try {
    const { title, amount, expense_date, category, notes } = req.body;
    const shop_id = req.bodyShopId;

    if (!title || !amount || !expense_date || !shop_id) {
      return res.status(400).json({
        success: false,
        message: "Title, Amount, Expense Date and Shop ID are required.",
      });
    }

    const expense = await Expense.create({
      title,
      amount,
      expense_date,
      category,
      notes,
      shop_id,
      created_by: req.user.id,
    });

    return res
      .status(201)
      .json({ success: true, message: "Expense created", data: expense });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create expense",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Get Expenses
// -------------------------------------
export const getExpenses = async (req, res) => {
  try {
    const whereClause = req.shopFilter || {};

    const expenses = await Expense.findAll({
      where: whereClause,
      order: [["expense_date", "DESC"]],
    });

    return res
      .status(200)
      .json({ success: true, message: "Expenses retrieved", expenses });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve expenses",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Get Expense By Id
// -------------------------------------
export const getExpenseById = async (req, res) => {
  try {
    const { id } = req.params;

    const expense = await Expense.findOne({
      where: { id },
      include: [
        {
          model: User,
          as: "createdBy",
          attributes: ["id", "name", "email"],
        },
        {
          model: Shop, // Include shop info if needed
          attributes: ["id", "name"],
        },
      ],
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    // Ensure it belongs to the shop
    if (req.shopFilter?.shop_id && expense.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Expense belongs to another shop.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense retrieved",
      expense,
    });
  } catch (error) {
    console.error("Error in getExpenseById:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve expense",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// -------------------------------------
// Update Expense
// -------------------------------------
export const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, expense_date, category, notes } = req.body;
    const shop_id = req.bodyShopId;

    if (!title || !amount || !expense_date || !shop_id) {
      return res.status(400).json({
        success: false,
        message: "Title, Amount, Expense Date and Shop ID are required.",
      });
    }

    const expense = await Expense.findByPk(id);
    if (!expense)
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });

    // Ensure it belongs to the shop
    if (req.shopFilter?.shop_id && expense.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Expense belongs to another shop.",
      });
    }

    // Only creator or admin can update
    if (req.user.role_id !== 1 && expense.created_by !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Can only update own expenses.",
      });
    }

    expense.title = title;
    expense.amount = amount;
    expense.expense_date = expense_date;
    expense.category = category;
    expense.notes = notes;
    expense.shop_id = shop_id;
    expense.created_by = req.user.id;

    await expense.save();
    return res.status(200).json({ success: true, message: "Expense updated", expense });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update expense",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Delete Expense
// -------------------------------------
export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findByPk(id);

    if (!expense)
      return res
        .status(404)
        .json({ success: false, message: "Expense not found" });

    // Ensure it belongs to the shop
    if (req.shopFilter?.shop_id && expense.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Expense belongs to another shop.",
      });
    }

    // Only creator or admin can delete
    if (req.user.role_id !== 1 && expense.created_by !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Can only delete own expenses.",
      });
    }

    await expense.destroy();
    return res.status(200).json({ success: true, message: "Expense deleted" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete expense",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};
