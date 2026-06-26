import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const MaterialUsage = sequelize.define('MaterialUsage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  material_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity_used: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName: 'material_usage',
  underscored: true,
  timestamps: true,
  updatedAt: "updated_at",
  createdAt: "created_at",
});

export default MaterialUsage;
