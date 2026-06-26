import sequelize from "../config/db.js";
import {
  Order,
  OrderItem,
  Payment,
  Customer,
  Item,
  Invoice,
  Inventory,
  SaleTransaction,
} from "../models/associations.model.js";
import {
  generateOrderNumber,
  generateInvoiceNumber,
} from "../utils/id.util.js";

// -------------------------------------
// Create Order
// -------------------------------------
export const createOrder = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const shop_id = req.bodyShopId;
    const {
      customer_id,
      items,
      order_date,
      delivery_date,
      advance_amount = 0,
      notes,
    } = req.body;

    if (!customer_id || !items || !items.length) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Customer ID and Items are required.",
      });
    }

    // Generate Order Number
    const lastOrder = await Order.findOne({ order: [["order_number", "DESC"]] });
    const order_number = generateOrderNumber(lastOrder?.order_number);

    // Create Order initial
    const order = await Order.create(
      {
        shop_id,
        order_number,
        customer_id,
        order_date,
        delivery_date,
        notes,
        advance_amount,
        total_amount: 0, // Will update shortly
        remaining_amount: 0,
        created_by: req.user.id,
      },
      { transaction: t },
    );

    let totalAmount = 0;

    // Process Items
    const orderItemsToCreate = items.map((item) => {
      const itemTotal = parseFloat(item.quantity) * parseFloat(item.unit_price);
      totalAmount += itemTotal;
      return {
        order_id: order.id,
        item_id: item.item_id,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: itemTotal,
      };
    });

    await OrderItem.bulkCreate(orderItemsToCreate, { transaction: t });

    // Verify and Update Inventory
    for (const item of items) {
      const inventory = await Inventory.findOne({
        where: { item_id: item.item_id, shop_id },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!inventory) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Item ID ${item.item_id} is not in inventory.`,
        });
      }

      if (inventory.stock_quantity < parseInt(item.quantity, 10)) {
        await t.rollback();
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for Item ID ${item.item_id}. Available: ${inventory.stock_quantity}, Requested: ${item.quantity}.`,
        });
      }

      await inventory.decrement("stock_quantity", {
        by: parseInt(item.quantity, 10),
        transaction: t,
      });
    }

    // Calculate final amounts
    const advance = parseFloat(advance_amount);
    const remaining_amount = totalAmount - advance;

    if (remaining_amount < 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Advance amount cannot be greater than total amount.",
      });
    }

    await order.update(
      {
        total_amount: totalAmount,
        remaining_amount: remaining_amount,
      },
      { transaction: t },
    );

    // Process Initial Payment if advance > 0
    if (advance > 0) {
      await Payment.create(
        {
          order_id: order.id,
          shop_id: shop_id,
          amount: advance,
          payment_method: req.body.payment_method || "cash",
          notes: "Advance Payment",
          received_by: req.user.id,
        },
        { transaction: t },
      );

      // Record Sale Transaction
      await SaleTransaction.create(
        {
          shop_id,
          order_id: order.id,
          amount: advance,
          transaction_date: order_date || new Date().toISOString().split("T")[0],
          transaction_type: "payment",
          payment_method: req.body.payment_method || "cash",
          notes: "Advance Payment for Order #" + order_number,
        },
        { transaction: t }
      );
    }

    // Process Invoice
    const lastInvoice = await Invoice.findOne({ order: [["invoice_number", "DESC"]] });
    const invoice_number = generateInvoiceNumber(lastInvoice?.invoice_number);
    await Invoice.create(
      {
        order_id: order.id,
        invoice_number,
        total_amount: totalAmount,
      },
      { transaction: t },
    );

    await t.commit();

    // Fetch final order
    const completedOrder = await Order.findByPk(order.id, {
      include: [OrderItem, Payment, Invoice],
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      completedOrder,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: process.env.NODE_ENV === "development" ? error.message : "Failed to create order",
    });
  }
};

// -------------------------------------
// Get All Orders
// -------------------------------------
export const getOrders = async (req, res) => {
  try {
    const whereClause = req.shopFilter || {};

    const orders = await Order.findAll({
      where: whereClause,
      include: [{ model: Customer, attributes: ["id", "name", "phone_number"], paranoid: false }],
      order: [["created_at", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Orders retrieved",
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Order by ID
// -------------------------------------
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, {
      include: [
        { model: Customer, attributes: ["id", "name", "phone_number", "address"], paranoid: false },
        { model: OrderItem, include: [{ model: Item, paranoid: false }] },
        { model: Payment },
        { model: Invoice },
      ],
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (req.shopFilter?.shop_id && order.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order retrieved",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve order",
      error: error.message,
    });
  }
};

// -------------------------------------
// Update Order Status
// -------------------------------------
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (req.shopFilter?.shop_id && order.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    await order.update({ status });

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
      error: error.message,
    });
  }
};

// -------------------------------------
// Update Order (General)
// -------------------------------------
export const updateOrder = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const {
      delivery_date,
      status,
      notes,
      remaining_amount, // Use with caution, usually updated via payments
    } = req.body;

    const order = await Order.findByPk(id, { transaction: t });
    if (!order) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (req.shopFilter?.shop_id && order.shop_id !== req.shopFilter.shop_id) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    await order.update(
      {
        delivery_date: delivery_date || order.delivery_date,
        status: status || order.status,
        notes: notes !== undefined ? notes : order.notes,
        remaining_amount: remaining_amount !== undefined ? remaining_amount : order.remaining_amount,
      },
      { transaction: t }
    );

    await t.commit();
    return res.status(200).json({
      success: true,
      message: "Order updated successfully",
      order,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: "Failed to update order",
      error: error.message,
    });
  }
};

// -------------------------------------
// Delete Order
// -------------------------------------
export const deleteOrder = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;
    const order = await Order.findByPk(id, { transaction: t });

    if (!order) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (req.shopFilter?.shop_id && order.shop_id !== req.shopFilter.shop_id) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    // Delete related items, payments, etc. or use cascade if defined
    // For now, we'll just delete the order and let DB handle or manually delete
    await order.destroy({ transaction: t });

    await t.commit();
    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: "Failed to delete order",
      error: error.message,
    });
  }
};



