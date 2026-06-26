import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Inventory = sequelize.define('Inventory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  shop_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: 'inventory_shop_product'
  },
  item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: 'inventory_shop_product'
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'inventory',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

export default Inventory;
