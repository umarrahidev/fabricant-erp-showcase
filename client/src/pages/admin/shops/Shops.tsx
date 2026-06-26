import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { shopsApi } from "@/services/api/shops";
import type { Shop } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Eye, Pencil } from "lucide-react";
import { motion } from "framer-motion";
// import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { Badge } from "@/components/ui/badge";

const Shops = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);
  // const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);

  useEffect(() => {
    fetchShops();
  }, []);

  // Fetch shops from api
  const fetchShops = async () => {
    try {
      setLoading(true);
      const data = await shopsApi.getShops();
      setShops(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch shops");
    } finally {
      setLoading(false);
    }
  };

  // Delete shop from api
  // const handleDelete = async () => {
  //   if (!deleteId) return;

  //   try {
  //     await shopsApi.deleteShop(deleteId);
  //     toast.success("Shop deleted successfully");
  //     fetchShops();
  //     setDeleteId(null);
  //   } catch (error: any) {
  //     toast.error(error?.response?.data?.message || "Failed to delete shop");
  //   }
  // };

  // Handle view shop details
  const handleViewDetails = (shop: Shop) => {
    setSelectedEntry(shop);
    setIsViewDialogOpen(true);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Shops</Heading>
            <p className="text-slate-600">Manage all registered fabrication shops.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => navigate("/admin/shops/new")} disabled={loading}>
              <Plus className="h-4 w-4 mr-1" /> Create Shop
            </Button>
            <Button onClick={fetchShops} disabled={loading} variant="outline" size="icon" title="Refresh">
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
                  <TableHead>S.No</TableHead>
                  <TableHead>Shop Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Assigned Staff</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shops.length > 0 ? (
                  shops.map((shop, index) => (
                    <TableRow key={shop.id}>
                      <TableCell className="font-mono">{index + 1}</TableCell>
                      <TableCell className="font-medium">{shop.name}</TableCell>
                      <TableCell>{shop.location || "-"}</TableCell>
                      <TableCell>
                        {shop.Users && shop.Users.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {shop.Users.map((u) => (
                              <Badge key={u.id} variant="secondary" className="text-xs">
                                {u.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {shop.status !== false ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="destructive">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(shop)}
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => navigate(`/admin/shops/${shop.id}/edit`)}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {/* <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeleteId(shop.id!)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button> */}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No shops registered.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {/* <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} /> */}

        {/* View Details Dialog */}
        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Shop Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID</span>
                <span className="font-medium font-mono bg-slate-100 px-2 rounded">{selectedEntry.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shop Name</span>
                <span className="font-medium">{selectedEntry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Location</span>
                <span className="font-medium">{selectedEntry.location || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Assigned Staff</span>
                <div className="flex flex-col items-end gap-1">
                  {selectedEntry.Users && selectedEntry.Users.length > 0 ? (
                    selectedEntry.Users.map((u: any) => (
                      <span key={u.id} className="font-medium text-xs bg-slate-100 px-2 py-0.5 rounded">
                        {u.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Image URL</span>
                <span className="font-medium">{selectedEntry.image_url || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${selectedEntry.status !== false ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {selectedEntry.status !== false ? 'Active' : 'Inactive'}
                </span>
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

export default Shops;