// client/src/types.ts
export interface User {
  id: number;
  shop_id?: string | null;
  role_id?: number;
  name: string;
  email: string;
  role_name: string; // role name (e.g. "admin", "staff")
  shop_name?: string | null; // shop name (e.g. "Shop 1", "Shop 2")
  phone_number?: string;
  status?: boolean;
  profile_picture?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Profile {
  id?: number;
  name: string;
  email: string;
  phone_number: string;
  role_id?: number;
  shop_id?: string;
  role_name?: string;
  shop_name?: string;
  profile_picture?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id?: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Size {
  id?: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Item {
  id?: number;
  shop_id?: string;
  category_id?: number | null;
  size_id?: number | null;
  name: string;
  unit?: string;
  base_price: number | string;
  description?: string;
  Category?: Category;
  Size?: Size;
  created_at?: string;
  updated_at?: string;
}

export interface Shop {
  id?: string;
  name: string;
  location?: string;
  image_url?: string;
  status?: boolean;
  Users?: { id: number; name: string }[];
  created_at?: string;
  updated_at?: string;
}

export interface Customer {
  id?: string;
  shop_id?: string;
  name: string;
  phone_number?: string;
  address?: string;
  city?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Expense {
  id?: number;
  shop_id?: string;
  title: string;
  amount: number | string;
  expense_date: string;
  category?: string;
  notes?: string;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  id?: number;
  order_id?: number;
  item_id: number;           // FK → items.id
  description?: string;
  quantity: number | string;
  unit_price: number | string;
  total_price?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface Order {
  id?: number;
  shop_id?: string;
  order_number: string;
  customer_id: string;
  order_date: string;
  delivery_date?: string;
  status: "pending" | "in_progress" | "ready" | "delivered" | "cancelled";
  total_amount: number;
  advance_amount: number | string;
  remaining_amount: number | string;
  notes?: string;
  created_by?: number;
  Customer?: Customer;
  OrderItems?: OrderItem[];
  Payments?: Payment[];
  created_at?: string;
  updated_at?: string;
  order?: Partial<Order>;
}

export interface Payment {
  id?: number;
  order_id: number;
  amount: number | string;
  payment_date: string;
  payment_method: string;
  notes?: string;
  received_by?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Material {
  id?: number;
  name: string;
  unit: string;
  stock_quantity?: number | string;
  cost_per_unit?: number | string;
  created_at?: string;
  updated_at?: string;
}

export interface Vendor {
  id?: number;
  name: string;
  phone?: string;
  address?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Inventory {
  id?: number;
  shop_id?: string;
  item_id: number;
  stock_quantity: number;
  Item?: Item;
  created_at?: string;
  updated_at?: string;
}

export interface PurchaseOrderItem {
  id?: number;
  purchase_order_id?: number;
  item_id: number;
  quantity: number | string;
  unit_cost: number | string;
  total_cost: number | string;
  Item?: Item;
  created_at?: string;
  updated_at?: string;
}

export interface PurchaseOrder {
  id?: number;
  shop_id?: string;
  vendor_id: number;
  date: string;
  po_number?: string;
  total_amount: number | string;
  notes?: string;
  Vendor?: Vendor;
  PurchaseOrderItems?: PurchaseOrderItem[];
  created_at?: string;
  updated_at?: string;
}
