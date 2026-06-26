import {
  Order,
  Expense,
  Customer,
  Item,
  OrderItem,
} from "../models/associations.model.js";
import { Op, fn, col } from "sequelize";

// -------------------------------------
// 🟢 Get Dashboard Summary (Top-level stats)
// -------------------------------------
export const getDashboardSummary = async (req, res) => {
  try {
    const shop_id = req.shopFilter?.shop_id; // From attachShopFilter middleware

    const [
      totalOrders,
      totalRevenue,
      totalExpenses,
      totalCustomers,
      totalProducts,
      pendingOrders,
    ] = await Promise.all([
      Order.count({ where: { shop_id } }),
      Order.sum("total_amount", { where: { shop_id } }),
      Expense.sum("amount", { where: { shop_id } }),
      Customer.count(),
      Item.count(),
      Order.count({ where: { shop_id, status: "pending" } }),
    ]);

    const revenue = parseFloat(totalRevenue || 0);
    const expenses = parseFloat(totalExpenses || 0);
    const netProfit = revenue - expenses;

    return res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: revenue,
        totalExpenses: expenses,
        totalCustomers,
        totalProducts,
        pendingOrders,
        netProfit,
      },
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to get dashboard summary",
      error: process.env.NODE_ENV === "development" ? err : undefined,
    });
  }
};

// -------------------------------------
// 🟢 Get Monthly Analytics (For Charts)
// -------------------------------------
export const getMonthlyAnalytics = async (req, res) => {
  try {
    const shop_id = req.shopFilter?.shop_id;
    const year = req.query.year || new Date().getFullYear();

    // Sales by month
    const sales = await Order.findAll({
      where: {
        shop_id,
        order_date: {
          [Op.between]: [`${year}-01-01`, `${year}-12-31`],
        },
      },
      attributes: [
        [fn("MONTH", col("order_date")), "month"],
        [fn("SUM", col("total_amount")), "total_sales"],
      ],
      group: [fn("MONTH", col("order_date"))],
      order: [[fn("MONTH", col("order_date")), "ASC"]],
    });

    // Expenses by month
    const expenses = await Expense.findAll({
      where: {
        shop_id,
        expense_date: {
          [Op.between]: [`${year}-01-01`, `${year}-12-31`],
        },
      },
      attributes: [
        [fn("MONTH", col("expense_date")), "month"],
        [fn("SUM", col("amount")), "total_expenses"],
      ],
      group: [fn("MONTH", col("expense_date"))],
      order: [[fn("MONTH", col("expense_date")), "ASC"]],
    });

    return res.status(200).json({
      success: true,
      data: { sales, expenses },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// -------------------------------------
// 🟢 Get Recent Activity
// -------------------------------------
export const getRecentActivity = async (req, res) => {
  try {
    const shop_id = req.shopFilter?.shop_id;

    const [recentOrders, recentExpenses] = await Promise.all([
      Order.findAll({
        where: { shop_id },
        limit: 5,
        order: [["created_at", "DESC"]],
        include: [{ model: Customer, attributes: ["name"], paranoid: false }],
      }),
      Expense.findAll({
        where: { shop_id },
        limit: 5,
        order: [["created_at", "DESC"]],
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { recentOrders, recentExpenses },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// -------------------------------------
// 🟢 Get Expense Breakdown (ByCategory)
// -------------------------------------
export const getExpenseBreakdown = async (req, res) => {
  try {
    const shop_id = req.shopFilter?.shop_id;

    const breakdown = await Expense.findAll({
      where: { shop_id },
      attributes: ["category", [fn("SUM", col("amount")), "total_amount"]],
      group: ["category"],
    });

    return res.status(200).json({
      success: true,
      data: breakdown,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// -------------------------------------
// 🟢 Get Top Items
// -------------------------------------
export const getTopProducts = async (req, res) => {
  try {
    const shop_id = req.shopFilter?.shop_id;

    const topProducts = await OrderItem.findAll({
      attributes: [
        "item_id",
        [fn("COUNT", col("item_id")), "order_count"],
        [fn("SUM", col("quantity")), "total_quantity"],
      ],
      include: [
        {
          model: Item,
          attributes: ["name", "unit"],
          paranoid: false,
        },
      ],
      group: ["item_id", "Item.id"],
      order: [[fn("COUNT", col("item_id")), "DESC"]],
      limit: 5,
    });

    return res.status(200).json({
      success: true,
      data: topProducts,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
