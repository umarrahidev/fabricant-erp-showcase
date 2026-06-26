import sequelize from "../config/db.js";
import { Payment, Order, SaleTransaction, User } from "../models/associations.model.js";

// -------------------------------------
// Add Payment
// -------------------------------------
export const addPayment = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { order_id, amount, payment_method, notes } = req.body;
    const received_by = req.user.id;

    if (!order_id || !amount) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Order ID and Amount are required.",
      });
    }

    const order = await Order.findByPk(order_id, { transaction: t });
    if (!order) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (req.shopFilter?.shop_id && order.shop_id !== req.shopFilter.shop_id) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Forbidden. Cannot process payment for another shop.",
      });
    }

    const paymentAmount = parseFloat(amount);
    const existingRemaining = parseFloat(order.remaining_amount);

    if (paymentAmount > existingRemaining) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Overpayment amount. Remaining balance is only ${existingRemaining}`,
      });
    }

    const payment = await Payment.create(
      {
        shop_id: order.shop_id,
        order_id,
        amount: paymentAmount,
        payment_method,
        notes,
        received_by,
      },
      { transaction: t },
    );

    // Record Sale Transaction
    await SaleTransaction.create(
      {
        shop_id: order.shop_id,
        order_id: order.id,
        amount: paymentAmount,
        transaction_date: new Date().toISOString().split("T")[0],
        transaction_type: "payment",
        payment_method: payment_method || "cash",
        notes: notes || "Order Payment",
      },
      { transaction: t }
    );

    const newRemaining = existingRemaining - paymentAmount;

    await order.update(
      {
        remaining_amount: newRemaining,
      },
      { transaction: t },
    );

    await t.commit();
    return res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      payment,
      new_remaining_balance: newRemaining,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: "Failed to record payment",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Get All Payments
// -------------------------------------
export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.findAll(
      {
        include: [
          {
            model: Order,
            attributes: ["order_number", "total_amount", "remaining_amount"],
          },
          {
            model: User,
            attributes: ["name"],
          },
        ],
      }
    );
    return res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get payments",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Get Single Payment
// -------------------------------------
export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }
    return res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get payment",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

// -------------------------------------
// Update Payment
// -------------------------------------
export const updatePayment = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const { amount, payment_method, notes } = req.body;
    const received_by = req.user.id;

    if (!amount) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Amount is required.",
      });
    }

    const payment = await Payment.findByPk(id, { transaction: t });
    if (!payment) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (req.shopFilter?.shop_id && payment.shop_id !== req.shopFilter.shop_id) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Forbidden. Cannot process payment for another shop.",
      });
    }

    const paymentAmount = parseFloat(amount);
    const existingRemaining = parseFloat(payment.amount);

    if (paymentAmount > existingRemaining) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: `Overpayment amount. Remaining balance is only ${existingRemaining}`,
      });
    }

    const newRemaining = existingRemaining - paymentAmount;

    await payment.update(
      {
        amount: paymentAmount,
        payment_method,
        notes,
        received_by,
      },
      { transaction: t },
    );

    await t.commit();
    return res.status(200).json({
      success: true,
      message: "Payment updated successfully",
      payment,
      new_remaining_balance: newRemaining,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: "Failed to update payment",
      error: process.env.NODE_ENV === "development" ? error : undefined,
    });
  }
};

