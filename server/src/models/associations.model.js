// server\src\models\associations.js
import Shop from './shop.model.js';
import User from './user.model.js';
import Customer from './customer.model.js';
import Category from './category.model.js';
import Size from './size.model.js';
import Item from './item.model.js';
import Order from './order.model.js';
import OrderItem from './order-item.model.js';
import Measurement from './measurement.model.js';
import Payment from './payment.model.js';
import Expense from './expense.model.js';
import Material from './material.model.js';
import MaterialUsage from './material-usage.model.js';
import Invoice from './invoice.model.js';
import Role from './role.model.js';
import Profile from './profile.model.js';
import Vendor from './vendor.model.js';
import Inventory from './inventory.model.js';
import PurchaseOrder from './purchase-order.model.js';
import PurchaseOrderItem from './purchase-order-item.model.js';
import SaleTransaction from './sale-transaction.model.js';
import PurchaseOrderTransaction from './purchase-order-transaction.model.js';


// ✅ Shop ↔ User
Shop.hasMany(User, { foreignKey: 'shop_id' });
User.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Role ↔ User
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

// ✅ User ↔ Profile
User.hasOne(Profile, { foreignKey: 'user_id' });
Profile.belongsTo(User, { foreignKey: 'user_id' });

// ✅ Shop ↔ Customer removed, Customer is GLOBAL

// ✅ Shop ↔ Item removed, Item is GLOBAL

// ✅ Shop ↔ Order
Shop.hasMany(Order, { foreignKey: 'shop_id' });
Order.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Shop ↔ Expense
Shop.hasMany(Expense, { foreignKey: 'shop_id' });
Expense.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Shop ↔ Material removed, Material is GLOBAL

// ✅ Category ↔ Item
Category.hasMany(Item, { foreignKey: 'category_id' });
Item.belongsTo(Category, { foreignKey: 'category_id' });

// ✅ Size ↔ Item
Size.hasMany(Item, { foreignKey: 'size_id' });
Item.belongsTo(Size, { foreignKey: 'size_id' });

// ✅ Customer ↔ Order
Customer.hasMany(Order, { foreignKey: 'customer_id' });
Order.belongsTo(Customer, { foreignKey: 'customer_id' });

// ✅ Order ↔ OrderItem
Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

// ✅ Item ↔ OrderItem
Item.hasMany(OrderItem, { foreignKey: 'item_id' });
OrderItem.belongsTo(Item, { foreignKey: 'item_id' });

// ✅ OrderItem ↔ Measurement
OrderItem.hasOne(Measurement, { foreignKey: 'order_item_id' });
Measurement.belongsTo(OrderItem, { foreignKey: 'order_item_id' });

// ✅ Order ↔ Payment
Order.hasMany(Payment, { foreignKey: 'order_id' });
Payment.belongsTo(Order, { foreignKey: 'order_id' });

// ✅ User ↔ Payment
User.hasMany(Payment, { foreignKey: 'received_by' });
Payment.belongsTo(User, { foreignKey: 'received_by' });

// ✅ Order ↔ Invoice
Order.hasOne(Invoice, { foreignKey: 'order_id' });
Invoice.belongsTo(Order, { foreignKey: 'order_id' });

// ✅ Order ↔ MaterialUsage
Order.hasMany(MaterialUsage, { foreignKey: 'order_id' });
MaterialUsage.belongsTo(Order, { foreignKey: 'order_id' });

// ✅ Material ↔ MaterialUsage
Material.hasMany(MaterialUsage, { foreignKey: 'material_id' });
MaterialUsage.belongsTo(Material, { foreignKey: 'material_id' });

// ✅ User ↔ Expense
User.hasMany(Expense, { foreignKey: 'created_by', as: 'expenses' });  // User can have many expenses
Expense.belongsTo(User, { foreignKey: 'created_by', as: 'createdBy' }); // Expense is created by a user

// ✅ Shop ↔ Vendor removed, Vendor is GLOBAL

// ✅ Shop ↔ Purchase
Shop.hasMany(PurchaseOrder, { foreignKey: 'shop_id' });
PurchaseOrder.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Vendor ↔ Purchase
Vendor.hasMany(PurchaseOrder, { foreignKey: 'vendor_id' });
PurchaseOrder.belongsTo(Vendor, { foreignKey: 'vendor_id' });

// ✅ Purchase ↔ PurchaseItem
PurchaseOrder.hasMany(PurchaseOrderItem, { foreignKey: 'purchase_order_id' });
PurchaseOrderItem.belongsTo(PurchaseOrder, { foreignKey: 'purchase_order_id' });

// ✅ Item ↔ PurchaseItem
Item.hasMany(PurchaseOrderItem, { foreignKey: 'item_id' });
PurchaseOrderItem.belongsTo(Item, { foreignKey: 'item_id' });

// ✅ Item ↔ Inventory
Item.hasMany(Inventory, { foreignKey: 'item_id' });
Inventory.belongsTo(Item, { foreignKey: 'item_id' });

// ✅ Shop ↔ Inventory
Shop.hasMany(Inventory, { foreignKey: 'shop_id' });
Inventory.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Shop ↔ SaleTransaction
Shop.hasMany(SaleTransaction, { foreignKey: 'shop_id' });
SaleTransaction.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Order ↔ SaleTransaction
Order.hasMany(SaleTransaction, { foreignKey: 'order_id' });
SaleTransaction.belongsTo(Order, { foreignKey: 'order_id' });

// ✅ Shop ↔ PurchaseTransaction
Shop.hasMany(PurchaseOrderTransaction, { foreignKey: 'shop_id' });
PurchaseOrderTransaction.belongsTo(Shop, { foreignKey: 'shop_id' });

// ✅ Vendor ↔ PurchaseTransaction
Vendor.hasMany(PurchaseOrderTransaction, { foreignKey: 'vendor_id' });
PurchaseOrderTransaction.belongsTo(Vendor, { foreignKey: 'vendor_id' });

// ✅ Purchase ↔ PurchaseTransaction
PurchaseOrder.hasMany(PurchaseOrderTransaction, { foreignKey: 'purchase_order_id' });
PurchaseOrderTransaction.belongsTo(PurchaseOrder, { foreignKey: 'purchase_order_id' });

// Export all models
export {
  Shop,
  User,
  Customer,
  Category,
  Item,
  Order,
  OrderItem,
  Measurement,
  Payment,
  Expense,
  Material,
  MaterialUsage,
  Invoice,
  Role,
  Size,
  Profile,
  Vendor,
  Inventory,
  PurchaseOrder,
  PurchaseOrderItem,
  SaleTransaction,
  PurchaseOrderTransaction
};