import sequelize from "../config/db.js";
import {
  PurchaseOrder,
  PurchaseOrderItem,
  Vendor,
  Inventory,
  Item,
} from "../models/associations.model.js";
import { generatePurchaseOrderNumber } from "../utils/id.util.js";

// -------------------------------------
// Create Purchase Order
// -------------------------------------
export const createPurchaseOrder = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const shop_id = req.bodyShopId || req.body.shop_id;
    const { vendor_id, items, date, notes } = req.body;

    if (!vendor_id || !items || !items.length) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Vendor ID and Items are required.",
      });
    }

    let totalAmount = 0;

    // Calculate total amount from items first
    items.forEach((item) => {
      totalAmount += parseFloat(item.quantity) * parseFloat(item.unit_cost);
    });

    // Generate PO Number
    const lastPo = await PurchaseOrder.findOne({
      where: { shop_id },
      order: [['po_number', 'DESC']],
    });
    const poNumber = generatePurchaseOrderNumber(lastPo?.po_number || null);

    // Create Purchase Order
    const purchaseOrder = await PurchaseOrder.create(
      {
        shop_id,
        vendor_id,
        po_number: poNumber,
        date,
        total_amount: totalAmount,
        notes,
      },
      { transaction: t }
    );

    // Process Items and Update Inventory
    for (const item of items) {
      const itemTotal = parseFloat(item.quantity) * parseFloat(item.unit_cost);

      await PurchaseOrderItem.create(
        {
          purchase_order_id: purchaseOrder.id,
          item_id: item.item_id,
          quantity: item.quantity,
          unit_cost: item.unit_cost,
          total_cost: itemTotal,
        },
        { transaction: t }
      );

      // Find or Create Inventory record
      let inventory = await Inventory.findOne({
        where: { item_id: item.item_id, shop_id },
        transaction: t,
      });

      if (inventory) {
        // Increment existing stock
        await inventory.increment("stock_quantity", {
          by: parseInt(item.quantity, 10),
          transaction: t,
        });
      } else {
        // Create new inventory record
        await Inventory.create(
          {
            item_id: item.item_id,
            shop_id,
            stock_quantity: parseInt(item.quantity, 10),
          },
          { transaction: t }
        );
      }
    }

    await t.commit();

    const completedPurchase = await PurchaseOrder.findByPk(purchaseOrder.id, {
      include: [
        { model: Vendor, attributes: ["id", "name"], paranoid: false },
        { model: PurchaseOrderItem, include: [{ model: Item, attributes: ["name"], paranoid: false }] },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Purchase created successfully",
      purchase: completedPurchase,
    });
  } catch (error) {
    await t.rollback();
    return res.status(500).json({
      success: false,
      message: "Failed to create purchase",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Purchases
// -------------------------------------
export const getAllPurchaseOrders = async (req, res) => {
  try {
    const whereClause = req.shopFilter || {};

    const purchaseOrders = await PurchaseOrder.findAll({
      where: whereClause,
      include: [
        { model: Vendor, attributes: ["id", "name", "phone"], paranoid: false },
        { model: PurchaseOrderItem, include: [{ model: Item, paranoid: false }] },
      ],
      order: [["date", "DESC"]],
    });

    const purchaseOrdersWithItemCount = purchaseOrders.map((purchaseOrder) => {
      return {
        ...purchaseOrder.dataValues,
        total_items: purchaseOrder.PurchaseOrderItems.reduce(
          (acc, item) => acc + item.quantity,
          0
        ),
      };
    });

    return res.status(200).json({
      success: true,
      message: "Purchases retrieved",
      purchases: purchaseOrdersWithItemCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve purchases",
      error: error.message,
    });
  }
};

// -------------------------------------
// Get Purchase by ID
// -------------------------------------
export const getPurchaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const purchase = await PurchaseOrder.findByPk(id, {
      include: [
        { model: Vendor, attributes: ["id", "name", "phone", "address"], paranoid: false },
        { model: PurchaseOrderItem, include: [{ model: Item, paranoid: false }] },
      ],
    });

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: "Purchase not found",
      });
    }

    if (req.shopFilter?.shop_id && purchase.shop_id !== req.shopFilter.shop_id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Purchase retrieved",
      purchase,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve purchase",
      error: error.message,
    });
  }
};
