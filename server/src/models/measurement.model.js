import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Measurement = sequelize.define('Measurement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_item_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  height: {
    type: DataTypes.DECIMAL(10, 2),
  },
  width: {
    type: DataTypes.DECIMAL(10, 2),
  },
  length: {
    type: DataTypes.DECIMAL(10, 2),
  },
  unit: {
    type: DataTypes.ENUM('inches', 'cm', 'mm', 'ft'),
    defaultValue: 'inches'
  },
  notes: {
    type: DataTypes.TEXT,
  },
}, {
  tableName: 'measurements',
  underscored: true,
  timestamps: true,
  updatedAt: "updated_at",
  createdAt: "created_at",
});

export default Measurement;
