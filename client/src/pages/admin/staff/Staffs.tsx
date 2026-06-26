// client\src\pages\admin\staff\Staffs.tsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { usersApi } from "@/services/api/users";
import { shopsApi } from "@/services/api/shops";
import type { User, Shop } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Eye, Pencil, Search } from "lucide-react";
import { motion } from "framer-motion";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const Staffs = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [shops, setShops] = useState<Record<string, Shop>>({});
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch all users and shops
  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersData, shopsData] = await Promise.all([
        usersApi.getUsers(),
        shopsApi.getShops()
      ]);
      setUsers(usersData || []);

      const shopsMap: Record<string, Shop> = {};
      if (shopsData) {
        shopsData.forEach((s: Shop) => {
          shopsMap[s.id!] = s;
        });
      }
      setShops(shopsMap);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

   // Filter users based on search term
  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Delete user with confirmation
  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await usersApi.deleteUser(deleteId);
      toast.success("User deleted successfully");
      fetchData();
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete user");
    }
  };

  // View user details
  const handleViewDetails = (user: User) => {
    setSelectedEntry(user);
    setIsViewDialogOpen(true);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Staff / Users</Heading>
            <p className="text-slate-600">Manage all staff members across operations.</p>
          </div>
          <div className="flex items-center gap-2">
             <div className="relative flex-1 w-72">
             <Input
               type="text"
               placeholder="Search by staff name, phone, email..."
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-9 bg-white"
             />
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
           </div>
            <Button onClick={() => navigate("/admin/staffs/new")} disabled={loading}>
              <Plus className="h-4 w-4" /> Create Staff
            </Button>
            <Button onClick={fetchData} disabled={loading} variant="outline" size="icon" title="Refresh">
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
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Shop</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-mono">{index + 1}</TableCell>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.phone_number}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.shop_id ? shops[user.shop_id]?.name || user.shop_id : "All Shops"}</TableCell>
                      <TableCell>
                        {user.status === true ? (
                          <Badge variant="success">Active</Badge>
                        ) : user.status === false ? (
                          <Badge variant="destructive">Inactive</Badge>
                        ) : (
                          <Badge variant="secondary">Unknown</Badge>  // ← Fallback for undefined
                        )}
                      </TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(user)}
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => navigate(`/admin/staffs/${user.id}/edit`)}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {/* <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeleteId(user.id)}
                          title="Delete"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button> */}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No staff users found.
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
          title="Staff Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID</span>
                <span className="font-medium font-mono bg-slate-100 px-2 rounded">{selectedEntry.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{selectedEntry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span className="font-medium">{selectedEntry.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium">{selectedEntry.phone_number || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Role</span>
                <span className="font-medium">{selectedEntry.role_name || (selectedEntry.role_id === 1 ? 'ADMIN' : 'STAFF')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shop</span>
                <span className="font-medium">{selectedEntry.shop_id ? shops[selectedEntry.shop_id]?.name || selectedEntry.shop_id : "All Shops"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${selectedEntry.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {selectedEntry.status ? 'Active' : 'Inactive'}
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

export default Staffs;