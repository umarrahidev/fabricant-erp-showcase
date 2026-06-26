import { useState, useEffect } from "react";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { purchasesApi } from "@/services/api/purchase-orders";
import type { PurchaseOrder } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Search, Eye, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

const PurchaseOrders = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<PurchaseOrder | null>(null);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const data = await purchasesApi.getPurchases();
      setPurchaseOrders(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch purchases");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (purchase: PurchaseOrder) => {
    try {
      // Fetch full details including items
      const fullPurchase = await purchasesApi.getPurchase(purchase.id!);
      setSelectedEntry(fullPurchase);
      setIsViewDialogOpen(true);
    } catch (error: any) {
      toast.error("Failed to fetch purchase details");
    }
  };

  const filteredPurchaseOrders = purchaseOrders.filter((p) =>
    p.Vendor?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">
              Purchase Orders
            </Heading>
            <p className="text-slate-600">
              View history of stock purchases.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by vendor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button onClick={() => navigate('/staff/purchases/new')} disabled={loading}>
              <Plus className="h-4 w-4" />  Create PO
            </Button>
            <Button
              onClick={fetchPurchases}
              disabled={loading}
              variant="outline"
              size="icon"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>PO #</TableHead>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total Items</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPurchaseOrders.length > 0 ? (
                  filteredPurchaseOrders.map((purchase, index) => (
                    <TableRow key={purchase.id}>
                      <TableCell className="font-mono">{index + 1}</TableCell>
                      <TableCell className="font-medium">
                        {purchase.po_number}
                      </TableCell>
                      <TableCell className="font-medium">
                        {purchase.Vendor?.name || "Unknown"}
                      </TableCell>
                      <TableCell>
                        {new Date(purchase.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{purchase.PurchaseOrderItems?.length}</TableCell>
                      <TableCell className="font-semibold">PKR {Number(purchase.total_amount).toLocaleString()}</TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(purchase)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-12 text-muted-foreground"
                    >
                      No purchase orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Purchase Order Details"
        >
          {selectedEntry && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg">
                <div>
                  <span className="text-muted-foreground block text-xs uppercase">ID</span>
                  <span className="font-medium font-mono">{selectedEntry.id}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs uppercase">PO #</span>
                  <span className="font-medium">{selectedEntry.po_number}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs uppercase">Vendor Name</span>
                  <span className="font-medium">{selectedEntry.Vendor?.name}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs uppercase">Order Date</span>
                  <span className="font-medium">
                    {new Date(selectedEntry.date).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs uppercase">Total Amount</span>
                  <span className="font-medium text-primary">
                    Rs {Number(selectedEntry.total_amount).toLocaleString()}
                  </span>
                </div>
                {selectedEntry.notes && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground block text-xs uppercase">Notes</span>
                    <span className="font-medium">{selectedEntry.notes}</span>
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Items</h4>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Unit Cost</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedEntry.PurchaseOrderItems?.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.Item?.name || "Unknown"}</TableCell>
                          <TableCell> <Badge variant="secondary">{item.quantity}</Badge></TableCell>
                          <TableCell className="font-semibold">PKR {Number(item.unit_cost).toLocaleString()}</TableCell>
                          <TableCell className="text-right font-medium">
                            PKR {Number(item.total_cost).toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </ViewDetailModal>
      </div>
    </motion.div>
  );
};

export default PurchaseOrders;
