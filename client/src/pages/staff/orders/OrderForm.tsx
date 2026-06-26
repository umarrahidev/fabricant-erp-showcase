import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { ordersApi } from "@/services/api/orders";
import { customersApi } from "@/services/api/customers";
import { itemsApi } from "@/services/api/items";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Order, Customer, Item } from "@/types";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import SearchSelect from "@/components/ui/search-select";

// -----------------------------------------------------------------
// Local type for an order line-item (maps to OrderItem on server)
// -----------------------------------------------------------------
interface OrderLineItem {
  item_id: string;       // FK → items.id
  description: string;   // Custom description / notes for this line
  quantity: number;
  unit_price: number;
}

const emptyLineItem = (): OrderLineItem => ({
  item_id: "",
  description: "",
  quantity: 1,
  unit_price: 0,
});

// -----------------------------------------------------------------
// Component
// -----------------------------------------------------------------
const OrderForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Order>>({
    order_number: "",
    customer_id: "",
    order_date: new Date().toISOString().split("T")[0],
    delivery_date: "",
    status: "pending",
    total_amount: 0,
    advance_amount: 0,
    remaining_amount: 0,
    notes: "",
  });

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [lineItems, setLineItems] = useState<OrderLineItem[]>([emptyLineItem()]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  // 🟢 Fetch initial data on component mount
  useEffect(() => {
    fetchInitialData();
    if (editId) {
      fetchOrderData();
    }
  }, [editId]);

  // Recalculate totals whenever line items or advance_amount changes
  useEffect(() => {
    const total = lineItems.reduce(
      (sum, item) =>
        sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
      0
    );
    const remaining = Math.max(0, total - Number(formData.advance_amount || 0));

    setFormData((prev) => {
      if (prev.total_amount === total && prev.remaining_amount === remaining)
        return prev;
      return { ...prev, total_amount: total, remaining_amount: remaining };
    });
  }, [lineItems, formData.advance_amount]);

  // 🟢 Fetch customers and items from api
  const fetchInitialData = async () => {
    try {
      const [customerData, itemData] = await Promise.all([
        customersApi.getCustomers(),
        itemsApi.getItems(),
      ]);
      setCustomers(customerData || []);
      setItems(itemData || []);
    } catch {
      toast.error("Failed to load form data");
    }
  };

  // 🟢 Fetch order data from api
  const fetchOrderData = async () => {
    try {
      setFetchLoading(true);
      const data = await ordersApi.getOrderById(editId || "");
      // console.log(data, "data");
      setFormData({ ...data.order });

      if (data.order?.OrderItems && data.order.OrderItems.length > 0) {
        const fetched: OrderLineItem[] = data.order.OrderItems.map(
          (oi: any) => ({
            item_id: oi.item_id?.toString() || "",
            description: oi.description || "",
            quantity: Number(oi.quantity),
            unit_price: Number(oi.unit_price),
          })
        );
        setLineItems(fetched);
      } else {
        setLineItems([emptyLineItem()]);
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch order data"
      );
      navigate("/staff/orders");
    } finally {
      setFetchLoading(false);
    }
  };

  // 🟢 Handle form change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  // 🟢 Handle select change
  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🟢 Add line item
  const handleAddLineItem = () => {
    setLineItems((prev) => [...prev, emptyLineItem()]);
  };

  // 🟢 Remove line item
  const handleRemoveLineItem = (index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  };

  // 🟢 Line item handlers
  const handleLineItemChange = (
    index: number,
    field: keyof OrderLineItem,
    value: string | number
  ) => {
    setLineItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // 🟢 Submit order
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customer_id) {
      return toast.error("Please select a customer");
    }

    const validItems = lineItems.filter(
      (i) => i.item_id && Number(i.quantity) > 0
    );
    if (validItems.length === 0) {
      return toast.error(
        "Please add at least one valid item (item ID required)"
      );
    }

    const payload = {
      ...formData,
      items: validItems.map((i) => ({
        item_id: Number(i.item_id),
        description: i.description,
        quantity: Number(i.quantity),
        unit_price: Number(i.unit_price),
      })),
    };

    try {
      setLoading(true);
      if (editId) {
        await ordersApi.updateOrder(editId, payload);
        toast.success("Order updated successfully");
      } else {
        await ordersApi.createOrder(payload);
        toast.success("Order created successfully");
      }
      navigate("/staff/orders");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save order");
    } finally {
      setLoading(false);
    }
  };

  // 🟢 Loading state
  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto" />
          <p className="mt-2 text-muted-foreground">Loading order data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Button
            onClick={() => navigate("/staff/orders")}
            variant="outline"
            size="icon"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Order</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update order details." : "Create a new order."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6 space-y-5">
            {/* ── Order Details ── */}
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1 mb-5">
                Order Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="customer_id">
                    Customer <span className="text-red-500">*</span>
                  </Label>
                  <SearchSelect
                    options={customers.map((customer) => ({
                      label: customer.name,
                      value: customer.id!.toString(),
                    }))}
                    value={formData.customer_id}
                    placeholder="Select Customer"
                    onChange={(value) => handleSelectChange("customer_id", value)}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="order_date">
                    Order Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    id="order_date"
                    name="order_date"
                    value={formData.order_date || ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="delivery_date">
                    Delivery Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    id="delivery_date"
                    name="delivery_date"
                    value={formData.delivery_date || ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      handleSelectChange("status", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1 mt-4">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  placeholder="Enter notes"
                  value={formData.notes || ""}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* ── Order Items ── */}
            <div>
              <div className="flex items-center justify-between border-b pb-1 mb-5">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                  Order Items
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddLineItem}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </div>

              <div className="space-y-4">
                {lineItems.map((lineItem, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row gap-4 items-start md:items-end p-4 border rounded-lg bg-slate-50/50"
                  >
                    {/* Item */}
                    <div className="flex-1 space-y-1 min-w-[160px]">
                      <Label>
                        Item <span className="text-red-500">*</span>
                      </Label>
                      <SearchSelect
                        options={items.map((item) => ({
                          label: item.name,
                          value: item.id!.toString(),
                        }))}
                        value={lineItem.item_id}
                        placeholder="Select Item"
                        onChange={(value) => handleLineItemChange(index, "item_id", value)}
                      />
                    </div>

                    {/* Quantity */}
                    <div className="w-full md:w-24 space-y-1">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={lineItem.quantity}
                        onChange={(e) =>
                          handleLineItemChange(
                            index,
                            "quantity",
                            Number(e.target.value)
                          )
                        }
                      />
                    </div>

                    {/* Unit Price */}
                    <div className="w-full md:w-28 space-y-1">
                      <Label>Unit Price</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={lineItem.unit_price}
                        onChange={(e) =>
                          handleLineItemChange(
                            index,
                            "unit_price",
                            Number(e.target.value)
                          )
                        }
                      />
                    </div>

                    {/* Row Total */}
                    <div className="w-full md:w-32 space-y-1">
                      <Label>Total</Label>
                      <div className="h-10 flex items-center px-3 bg-muted rounded-md border text-sm font-medium">
                        PKR{" "}
                        {(
                          (Number(lineItem.quantity) || 0) *
                          (Number(lineItem.unit_price) || 0)
                        ).toLocaleString()}
                      </div>
                    </div>

                    {/* Remove */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 w-full md:w-10 h-10 shrink-0"
                      onClick={() => handleRemoveLineItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {lineItems.length === 0 && (
                  <div className="text-center py-6 text-slate-500 text-sm border-2 border-dashed rounded-xl">
                    No items added yet. Click "Add Item" to start.
                  </div>
                )}
              </div>
            </div>

            {/* ── Payment Details ── */}
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1 mb-5">
                Payment Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="total_amount">Total Amount (PKR)</Label>
                  <Input
                    type="number"
                    id="total_amount"
                    name="total_amount"
                    value={formData.total_amount || 0}
                    readOnly
                    className="bg-slate-100 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="advance_amount">Advance Amount (PKR)</Label>
                  <Input
                    type="number"
                    id="advance_amount"
                    name="advance_amount"
                    value={formData.advance_amount || 0}
                    onChange={handleChange}
                    step="0.01"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="remaining_amount">Remaining (PKR)</Label>
                  <Input
                    type="number"
                    id="remaining_amount"
                    name="remaining_amount"
                    value={formData.remaining_amount || 0}
                    readOnly
                    disabled
                    className="bg-slate-50"
                  />
                </div>
              </div>
            </div>

            {/* ── Form Actions ── */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/staff/orders")}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
              >
                {loading
                  ? editId
                    ? "Updating..."
                    : "Creating..."
                  : editId
                    ? "Update"
                    : "Create"}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </motion.div>
  );
};

export default OrderForm;