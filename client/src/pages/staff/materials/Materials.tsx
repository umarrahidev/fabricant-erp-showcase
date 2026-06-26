import { useState, useEffect } from "react";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { materialsApi } from "@/services/api/materials";
import type { Material } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, RefreshCw, Trash2, Eye, Search, Pencil, X } from "lucide-react";
import { motion } from "framer-motion";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Materials = () => {
  const { toast } = useToast();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Material | null>(null);

  const [formData, setFormData] = useState<Partial<Material>>({
    name: "",
    unit: "",
    cost_per_unit: "",
    stock_quantity: "",
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await materialsApi.getMaterials();
      setMaterials(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch materials");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await materialsApi.deleteMaterial(deleteId);
      toast.success("Material deleted successfully");
      fetchMaterials();
      setDeleteId(null);
      if (editingId === deleteId) handleCancel();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete material");
    }
  };

  const handleViewDetails = (material: Material) => {
    setSelectedEntry(material);
    setIsViewDialogOpen(true);
  };

  const handleEdit = (material: Material) => {
    setEditingId(material.id!);
    setFormData({
      name: material.name,
      unit: material.unit,
      cost_per_unit: material.cost_per_unit,
      stock_quantity: material.stock_quantity,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: "", unit: "", cost_per_unit: "", stock_quantity: "" });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.unit?.trim()) {
      return toast.error("Please provide name and unit");
    }

    try {
      setFormLoading(true);
      if (editingId) {
        await materialsApi.updateMaterial(editingId, formData);
        toast.success("Material updated successfully");
      } else {
        await materialsApi.createMaterial(formData);
        toast.success("Material added successfully");
      }
      fetchMaterials();
      handleCancel();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save material");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredMaterials = materials.filter((m) =>
    m.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6">
        <div>
          <Heading level={2} className="text-slate-800">
            Materials
          </Heading>
          <p className="text-slate-600">
            Manage raw materials and their costs.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Form */}
          <div className="lg:col-span-1">
            <form onSubmit={handleSubmit} className="sticky top-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                    {editingId ? "Edit Material" : "New Material"}
                  </h3>
                  {editingId && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={handleCancel}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="name">
                    Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g. Steel Pipe"
                    value={formData.name || ""}
                    onChange={handleChange}
                    required
                    disabled={formLoading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="unit">
                    Unit <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="unit"
                    name="unit"
                    placeholder="e.g. kg, meter"
                    value={formData.unit || ""}
                    onChange={handleChange}
                    required
                    disabled={formLoading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="cost_per_unit">Cost Per Unit</Label>
                  <Input
                    id="cost_per_unit"
                    name="cost_per_unit"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.cost_per_unit || ""}
                    onChange={handleChange}
                    disabled={formLoading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="stock_quantity">Stock Quantity</Label>
                  <Input
                    id="stock_quantity"
                    name="stock_quantity"
                    type="number"
                    step="0.01"
                    placeholder="0"
                    value={formData.stock_quantity || ""}
                    onChange={handleChange}
                    disabled={formLoading}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t">
                  {editingId ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={formLoading}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={formLoading}>
                        {formLoading ? "Updating..." : "Update"}
                      </Button>
                    </>
                  ) : (
                    <Button type="submit" disabled={formLoading} className="w-full">
                      <Plus className="h-4 w-4 mr-1" />
                      {formLoading ? "Creating..." : "Create Material"}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 bg-white"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
              <Button
                onClick={fetchMaterials}
                disabled={loading}
                variant="outline"
                size="icon"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.length > 0 ? (
                      filteredMaterials.map((material) => (
                        <TableRow
                          key={material.id}
                          className={
                            editingId === material.id ? "bg-muted/50" : ""
                          }
                        >
                          <TableCell className="font-medium">
                            {material.name}
                          </TableCell>
                          <TableCell>{material.unit}</TableCell>
                          <TableCell>{material.cost_per_unit}</TableCell>
                          <TableCell>{material.stock_quantity}</TableCell>
                          <TableCell className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleViewDetails(material)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleEdit(material)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setDeleteId(material.id!)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-12 text-muted-foreground"
                        >
                          No materials found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <DeleteConfirmModal
          open={deleteId !== null}
          onClose={() => setDeleteId(null)}
          onConfirm={handleDelete}
        />

        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Material Details"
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
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{selectedEntry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unit</span>
                <span className="font-medium">{selectedEntry.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cost Per Unit</span>
                <span className="font-medium">
                  {selectedEntry.cost_per_unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Stock Quantity</span>
                <span className="font-medium">
                  {selectedEntry.stock_quantity}
                </span>
              </div>
            </div>
          )}
        </ViewDetailModal>
      </div>
    </motion.div>
  );
};

export default Materials;
