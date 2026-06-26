import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { ordersApi } from "@/services/api/orders";
import type { Order } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Eye, Search, Download, Banknote } from "lucide-react";
import { pdf } from "@react-pdf/renderer";
import InvoicePDF from "@/components/InvoicePDF";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const Orders = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.getOrders();
      setOrders(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await ordersApi.deleteOrder(deleteId);
      toast.success("Order deleted successfully");
      fetchOrders();
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete order");
    }
  };

  const handleViewDetails = (order: Order) => {
    setSelectedEntry(order);
    setIsViewDialogOpen(true);
  };

  const handleDownloadInvoice = async (order: Order) => {
    try {
      toast.info("Generating invoice...");
      
      // Fetch full order details to get items
      const fullOrder = await ordersApi.getOrderById(order.id!);
      
      const blob = await pdf(
        <InvoicePDF
          order={fullOrder}
          items={fullOrder.OrderItems?.map((oi: any) => ({
            name: oi.Item?.name || oi.description || "Unknown Item",
            quantity: oi.quantity,
            unit_price: oi.unit_price,
          })) || []}
          total={fullOrder.total_amount}
          customer={fullOrder.Customer}
          paymentMethod={fullOrder.Payments?.[0]?.payment_method || "Cash"}
        />
      ).toBlob();
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Invoice-${fullOrder.order_number}.pdf`;
      link.click();
      toast.success("Invoice downloaded");
    } catch (error: any) {
      console.error("PDF Error:", error);
      toast.error("Failed to generate invoice");
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedEntry) return;
    try {
      await ordersApi.updateOrderStatus(selectedEntry.id!, newStatus);
      toast.success("Status updated to " + newStatus);
      fetchOrders();
      // Update local state for modal
      setSelectedEntry({ ...selectedEntry, status: newStatus });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.Customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Orders</Heading>
            <p className="text-slate-600">Manage fabrication orders and their statuses.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by order #, customer, status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button onClick={() => navigate("/staff/orders/new")} disabled={loading}>
              <Plus className="h-4 w-4" /> Create Order
            </Button>
            <Button onClick={fetchOrders} disabled={loading} variant="outline" size="icon">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>S.No</TableHead>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Order Date</TableHead>
                  <TableHead>Delivery Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order, index) => (
                    <TableRow key={order.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{order.order_number}</TableCell>
                      <TableCell>{order.Customer?.name || order.customer_id}</TableCell>
                      <TableCell>{order.order_date}</TableCell>
                      <TableCell>{order.delivery_date}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`px-2 py-1 rounded-full text-xs font-semibold ${order.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : order.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'ready'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-gray-100 text-gray-800'
                          }`}>
                          {order.status?.toLocaleUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-semibold">PKR {Number(order.total_amount).toLocaleString()}</TableCell>
                      <TableCell className="text-red-500 font-semibold">PKR {Number(order.remaining_amount).toLocaleString()}</TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(order)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {Number(order.remaining_amount) > 0 && (
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => navigate(`/staff/payments/new?order_id=${order.id}`)}
                            title="Record Payment"
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                          >
                            <Banknote className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleDownloadInvoice(order)}
                          title="Download Invoice"
                        >
                          <Download className="h-4 w-4" />
                        </Button>

                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />

        {/* View Details Dialog */}
        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Order Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-medium">{selectedEntry.order_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer</span>
                <span className="font-medium">{selectedEntry.Customer?.name || selectedEntry.customer_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Date</span>
                <span className="font-medium">{selectedEntry.order_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Date</span>
                <span className="font-medium">{selectedEntry.delivery_date || "-"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status</span>
                <Select
                  defaultValue={selectedEntry.status}
                  onValueChange={handleStatusUpdate}
                >
                  <SelectTrigger className="w-[140px] h-8 text-xs">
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
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="font-semibold">PKR {Number(selectedEntry.total_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Advance Amount</span>
                <span className="font-medium">PKR {Number(selectedEntry.advance_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-semibold">Remaining Amount</span>
                <span className="font-semibold">PKR {Number(selectedEntry.remaining_amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Notes</span>
                <span className="font-medium">{selectedEntry.notes || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created At</span>
                <span className="font-medium">
                  {new Date(selectedEntry.created_at || selectedEntry.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated At</span>
                <span className="font-medium">
                  {new Date(selectedEntry.updated_at || selectedEntry.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </ViewDetailModal>
      </div>
    </motion.div>
  );
};

export default Orders;