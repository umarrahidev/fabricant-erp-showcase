import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { customersApi } from "@/services/api/customers";
import type { Customer } from "@/types";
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

const Customers = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

   // Fetch data from API
   const fetchCustomers = async () => {
    try {
      setLoading(true);
      const data = await customersApi.getCustomers();
      setCustomers(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch customers");
    } finally {
      setLoading(false);
    }
  };

  // Delete customer with confirmation
  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await customersApi.deleteCustomer(deleteId);
      toast.success("Customer deleted successfully");
      fetchCustomers();
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete customer");
    }
  };

  // View customer details with modal dialog
  const handleViewDetails = (customer: Customer) => {
    setSelectedEntry(customer);
    setIsViewDialogOpen(true);
  };

  // Filter customers based on search term
  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Heading level={2} className="text-slate-800">Customers</Heading>
            <p className="text-slate-600">Manage your valuable clients and contacts.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 w-72">
              <Input
                type="text"
                placeholder="Search by name, phone, city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-white"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button onClick={() => navigate("/staff/customers/new")} disabled={loading}>
              <Plus className="h-4 w-4" /> Create Customer
            </Button>
            <Button onClick={fetchCustomers} disabled={loading} variant="outline" size="icon" title="Refresh">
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
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer, index) => (
                    <TableRow key={customer.id || index}>
                      <TableCell className="font-mono">{index + 1}</TableCell>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.phone_number || "-"}</TableCell>
                      <TableCell>{customer.address || "-"}</TableCell>
                      <TableCell>{customer.city || "-"}</TableCell>
                      <TableCell className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(customer)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => navigate(`/staff/customers/${customer.id}/edit`)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setDeleteId(customer.id!)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No customers found.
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
          title="Customer Details"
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
                <span className="text-muted-foreground">Phone Number</span>
                <span className="font-medium">{selectedEntry.phone_number || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">City</span>
                <span className="font-medium">{selectedEntry.city || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Address</span>
                <span className="font-medium">{selectedEntry.address || "-"}</span>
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

export default Customers;