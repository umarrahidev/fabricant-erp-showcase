import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { paymentsApi } from "@/services/api/payments";
import { ordersApi } from "@/services/api/orders";
import type { Payment, Order } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Search, Pencil, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
// import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { Badge } from "@/components/ui/badge";
import { ViewDetailModal } from "@/components/ViewDetailModal";


const Payments = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Record<number, Order>>({});
  const [loading, setLoading] = useState(false);
  // const [deleteId, setDeleteId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Payment | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [paymentsData, ordersData] = await Promise.all([
        paymentsApi.getPayments(),
        ordersApi.getOrders()
      ]);
      const sortedPayments = paymentsData ? [...paymentsData].reverse() : [];
      setPayments(sortedPayments);

      const ordersMap: Record<number, Order> = {};
      if (ordersData) {
        ordersData.forEach((o: Order) => {
          ordersMap[o.id!] = o;
        });
      }
      setOrders(ordersMap);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch payments");
    } finally {
      setLoading(false);
    }
  };

  // const handleDelete = async () => {
  //   if (!deleteId) return;

  //   try {
  //     await paymentsApi.deletePayment(deleteId);
  //     toast.success("Payment deleted successfully");
  //     fetchData();
  //     setDeleteId(null);
  //   } catch (error: any) {
  //     toast.error(error?.response?.data?.message || "Failed to delete payment");
  //   }
  // };

  const handleViewDetails = (payment: Payment) => {
    setSelectedEntry(payment);
    setIsViewDialogOpen(true);
  };

  const filteredPayments = payments.filter((payment) => {
    const orderItem = orders[payment.order_id];
    return (
      orderItem?.order_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      orderItem?.Customer?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.payment_method?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.order_id.toString().includes(searchTerm)
    );
  });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Payments</Heading>
            <p className="text-slate-600">Track incoming payments from customers.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by order #, customer, method..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button onClick={() => navigate("/staff/payments/new")} disabled={loading}>
              <Plus className="h-4 w-4" /> Create Payment
            </Button>
            <Button onClick={fetchData} disabled={loading} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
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
                  <TableHead>Date</TableHead>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length > 0 ? (
                  filteredPayments.map((payment, index) => {
                    const orderItem = orders[payment.order_id];
                    return (
                      <TableRow key={payment.id || index}>
                        <TableCell>{new Date(payment.payment_date).toLocaleDateString()}</TableCell>
                        <TableCell className="font-medium">{orderItem?.order_number || payment.order_id}</TableCell>
                        <TableCell>{orderItem?.Customer?.name || '-'}</TableCell>
                        <TableCell>{orderItem?.Customer?.phone_number || '-'}</TableCell>
                        <TableCell> <Badge variant="secondary" className="uppercase">{payment.payment_method}</Badge></TableCell>
                        <TableCell className="font-bold text-green-600">+PKR {Number(payment.amount).toLocaleString()}</TableCell>
                        <TableCell className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleViewDetails(payment)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => navigate(`/staff/payments/${payment.id}/edit`)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {/* <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setDeleteId(payment.id!)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button> */}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No payments found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {/* <div className="flex items-center justify-end gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1 || loading}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages || loading}
          >
            Next
          </Button>
        </div> */}
        {/* <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} /> */}

        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Payment Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID</span>
                <span className="font-mono font-medium bg-slate-100 px-2 rounded">
                  #{selectedEntry.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-medium">
                  {orders[selectedEntry.order_id]?.order_number || selectedEntry.order_id || "-"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer Name</span>
                <span className="font-medium">
                  {orders[selectedEntry.order_id]?.Customer?.name || "-"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer Phone Number</span>
                <span className="font-medium">{orders[selectedEntry.order_id]?.Customer?.phone_number || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium uppercase"> <Badge variant="secondary">{selectedEntry.payment_method || "-"}</Badge></span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold text-green-600">+PKR {Number(selectedEntry.amount || "-").toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Date</span>
                <span className="font-medium">{new Date(selectedEntry.payment_date || "-").toDateString()}</span>
              </div>


              <div className="flex justify-between">
                <span className="text-muted-foreground">Created At</span>
                <span className="font-medium">{new Date(selectedEntry.created_at || "-").toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated At</span>
                <span className="font-medium">{new Date(selectedEntry.updated_at || "-").toLocaleString()}</span>
              </div>

            </div>
          )}
        </ViewDetailModal>


      </div>
    </motion.div>
  );
};

export default Payments;
