import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { itemsApi } from "@/services/api/items";
import type { Item } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Eye, Trash2, Search, Pencil } from "lucide-react";
import { motion } from "framer-motion";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const Items = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await itemsApi.getItems();
      setItems(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch items");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await itemsApi.deleteItem(deleteId);
      toast.success("Item deleted successfully");
      fetchItems();
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete item");
    }
  };

  const handleViewDetails = (item: Item) => {
    setSelectedEntry(item);
    setIsViewDialogOpen(true);
  };

  const filteredItems = items.filter(
    (item) =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.Category?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.Size?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Items</Heading>
            <p className="text-slate-600">Manage fabrication offerings and materials.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by name, category, size..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button onClick={() => navigate("/staff/items/new")} disabled={loading}>
              <Plus className="h-4 w-4" />Create Item
            </Button>
            <Button onClick={fetchItems} disabled={loading} variant="outline" size="icon">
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
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Base Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, index) => (
                    <TableRow key={item.id || index}>
                      <TableCell className="font-mono">{index + 1}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.Category?.name || "-"}</TableCell>
                      <TableCell>{item.Size?.name || "-"}</TableCell>
                      <TableCell className="uppercase"> <Badge variant="secondary">{item.unit}</Badge></TableCell>
                      <TableCell className="font-semibold">PKR {Number(item.base_price).toLocaleString()}</TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(item)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => navigate(`/staff/items/${item.id}/edit`)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeleteId(item.id!)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No items found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />
          
        {/* View Details Dialog */}
        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Item Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID</span>
                <span className="font-medium font-mono"># {selectedEntry.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{selectedEntry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium">{selectedEntry.Category?.name || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Size</span>
                <span className="font-medium">{selectedEntry.Size?.name || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unit</span>
                <span className="font-medium uppercase"> <Badge variant="secondary">{selectedEntry.unit}</Badge></span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Base Price</span>
                <span className="font-medium">PKR {Number(selectedEntry.base_price).toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-muted-foreground">Description</span>
                <div className="bg-gray-50 p-2 rounded-md">
                  <span className="font-medium">{selectedEntry.description || "-"}</span>
                </div>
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

export default Items;