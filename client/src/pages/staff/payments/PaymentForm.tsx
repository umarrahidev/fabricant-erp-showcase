import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { paymentsApi } from "@/services/api/payments";
import { ordersApi } from "@/services/api/orders";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import type { Payment, Order } from "@/types";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const PaymentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const editId = id;

  const queryParams = new URLSearchParams(location.search);
  const initialOrderId = queryParams.get("order_id");

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Payment>>({ 
    order_id: undefined,
    amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: "cash",
    notes: "",
  });
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    if (initialOrderId) {
      setFormData(prev => ({ ...prev, order_id: Number(initialOrderId) }));
      
      // Auto-set amount if we have the order in dependencies
      const order = orders.find(o => String(o.id) === initialOrderId);
      if (order) {
        setFormData(prev => ({ ...prev, amount: Number(order.remaining_amount) }));
      }
    }
  }, [initialOrderId, orders]);

  useEffect(() => {
    fetchDependencies();
    if (editId) {
      fetchPaymentData();
    }
  }, [editId]);

  const fetchDependencies = async () => {
    try {
      const data = await ordersApi.getOrders();
      setOrders(data || []);
    } catch (error) {
      toast.error("Failed to load orders");
    }
  };

  const fetchPaymentData = async () => {
    try {
      setFetchLoading(true);
      const data = await paymentsApi.getPaymentById(editId || "");
      setFormData({
        ...data,
        payment_date: data.payment_date ? new Date(data.payment_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch payment data");
      navigate("/staff/payments");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === "number" ? Number(value) : value 
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: name === "order_id" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.order_id || !formData.amount) {
      return toast.error("Please provide an order and amount");
    }

    try {
      setLoading(true);
      if (editId) {
        await paymentsApi.updatePayment(editId, formData);
        toast.success("Payment updated successfully");
      } else {
        await paymentsApi.createPayment(formData);
        toast.success("Payment recorded successfully");
      }
      navigate("/staff/payments");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save payment");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading payment data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/staff/payments")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Payment</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update payment details." : "Record a customer payment."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Payment Information
            </h3>
            <div className="space-y-5">
              
              <div className="space-y-1">
                <Label htmlFor="order_id">Order ID <span className="text-red-500">*</span></Label>
                <Select value={formData.order_id ? String(formData.order_id) : ""} onValueChange={(value) => handleSelectChange("order_id", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Order" />
                  </SelectTrigger>
                  <SelectContent>
                    {orders.map((o) => (
                      <SelectItem key={o.id} value={String(o.id)}>
                        {o.order_number} - {o.Customer?.name || 'Unknown'} (Remaining: PKR {o.remaining_amount})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="amount">Amount <span className="text-red-500">*</span></Label>
                  <Input type="number" id="amount" name="amount" value={formData.amount || 0} onChange={handleChange} step="0.01" required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="payment_date">Date <span className="text-red-500">*</span></Label>
                  <Input type="date" id="payment_date" name="payment_date" value={formData.payment_date || ''} onChange={handleChange} required />
                </div>
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="payment_method">Payment Method</Label>
                <Select value={formData.payment_method} onValueChange={(value) => handleSelectChange("payment_method", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="check">Check</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" value={formData.notes || ''} onChange={handleChange} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/staff/payments")} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (editId ? "Updating..." : "Creating...") : (editId ? "Update" : "Create")}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default PaymentForm;
