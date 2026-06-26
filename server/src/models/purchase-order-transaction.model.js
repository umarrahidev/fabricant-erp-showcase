import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const PurchaseOrderTransaction = sequelize.define(
  "PurchaseOrderTransaction",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    shop_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    purchase_order_id: {
      type: DataTypes.INTEGER,
      allowNull: true, // Could be null if it's a general vendor payment
    },
    vendor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    transaction_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    transaction_type: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "payment", // e.g. "payment", "refund", "adjustment"
    },
    payment_method: {
      type: DataTypes.STRING,
    },
    notes: {
      type: DataTypes.TEXT,
    },
    created_by: {
      type: DataTypes.INTEGER,
    },
  },
  {
    tableName: "purchase_order_transactions",
    timestamps: true,
    underscored: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

export default PurchaseOrderTransaction;
