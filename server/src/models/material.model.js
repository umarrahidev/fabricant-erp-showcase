import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Material = sequelize.define('Material', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING, // e.g., "Nylon 6", "Polyester 100d"
    allowNull: false,
  },
  unit: {
    type: DataTypes.STRING, // e.g., "kg", "meter", "sheet", "pcs"
    defaultValue: 'kg',
  },
  stock_quantity: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  cost_per_unit: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  tableName: 'materials',
  underscored: true,
  timestamps: true,
  paranoid: true,
  updatedAt: "updated_at",
  createdAt: "created_at",
  deletedAt: "deleted_at",
});

export default Material;
