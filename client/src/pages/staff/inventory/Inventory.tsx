import { useState, useEffect } from "react";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { inventoryApi } from "@/services/api/inventory";
import type { Inventory } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Package, RefreshCw, Search, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const InventoryPage = () => {
  const { toast } = useToast();

  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const data = await inventoryApi.getInventory();
      setInventory(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch inventory");
    } finally {
      setLoading(false);
    }
  };

  const filteredInventory = inventory.filter((item) =>
    item.Item?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle get stock badge config
  const getStockBadgeConfig = (quantity: number) => {
    if (quantity > 10) {
      return { variant: "success" as const, icon: Package, label: `${quantity} in stock` };
    }
    if (quantity > 0) {
      return { variant: "warning" as const, icon: AlertTriangle, label: `${quantity} low stock` };
    }
    return { variant: "destructive" as const, icon: XCircle, label: "Out of stock" };
  };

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
              Inventory
            </Heading>
            <p className="text-slate-600">
              View current stock levels for all items.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by item name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button
              onClick={fetchInventory}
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
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Item Name</TableHead>
                  <TableHead>Stock Quantity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInventory.length > 0 ? (
                  filteredInventory.map((item, index) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-mono">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium">
                        {item.Item?.name || "Unknown Item"}
                      </TableCell>
                      {/* <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${item.stock_quantity > 10
                              ? "bg-green-100 text-green-700"
                              : item.stock_quantity > 0
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                            }`}
                        >
                          {item.stock_quantity}
                        </span>
                      </TableCell> */}
                      <TableCell>
                        {(() => {
                          const { variant, icon: Icon, label } = getStockBadgeConfig(item.stock_quantity);
                          return (
                            <Badge variant={variant} className="gap-1">
                              <Icon className="h-3 w-3" />
                              {label}
                            </Badge>
                          );
                        })()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center py-12 text-muted-foreground"
                    >
                      No inventory records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default InventoryPage;
