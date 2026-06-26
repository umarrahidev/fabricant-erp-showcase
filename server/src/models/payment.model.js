import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  shop_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  payment_method: {
    type: DataTypes.STRING,
    defaultValue: 'cash', // cash, bank_transfer, check
  },
  notes: {
    type: DataTypes.TEXT,
  },
  received_by: {
    type: DataTypes.INTEGER, // User ID who received payment
    allowNull: false,
  },
}, {
  tableName: 'payments',
  underscored: true,
  timestamps: true,
  updatedAt: "updated_at",
  createdAt: "created_at",
});

export default Payment;
