// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { Heading } from "@/components/ui/heading";
// import { Button } from "@/components/ui/button";
// import { useToast } from "@/components/ui/use-toast";
// import { categoriesApi } from "@/services/api/categories";
// import type { Category } from "@/types";
// import {
//   Table,
//   TableHeader,
//   TableBody,
//   TableRow,
//   TableHead,
//   TableCell,
// } from "@/components/ui/table";
// import { Skeleton } from "@/components/ui/skeleton";
// import { Plus, RefreshCw, Trash2, Eye, Search, Pencil } from "lucide-react";
// import { motion } from "framer-motion";
// import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
// import { ViewDetailModal } from "@/components/ViewDetailModal";
// import { Input } from "@/components/ui/input";

// const Categories = () => {
//   const { toast } = useToast();
//   const navigate = useNavigate();
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [deleteId, setDeleteId] = useState<number | null>(null);
//   const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
//   const [selectedEntry, setSelectedEntry] = useState<any>(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     fetchCategories();
//   }, []);

//   // Fetch data from API
//   const fetchCategories = async () => {
//     try {
//       setLoading(true);
//       const data = await categoriesApi.getCategories();
//       setCategories(data || []);
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to fetch categories");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Delete category with confirmation
//   const handleDelete = async () => {
//     if (!deleteId) return;

//     try {
//       await categoriesApi.deleteCategory(deleteId);
//       toast.success("Category deleted successfully");
//       fetchCategories();
//       setDeleteId(null);
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to delete category");
//     }
//   };

//   // View category details with modal dialog
//   const handleViewDetails = (category: Category) => {
//     setSelectedEntry(category);
//     setIsViewDialogOpen(true);
//   };

//   // Filter categories based on search term
//   const filteredCategories = categories.filter(
//     (category) =>
//       category.name?.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
//       <div className="space-y-6">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//           <div>
//             <Heading level={2} className="text-slate-800">Item Categories</Heading>
//             <p className="text-slate-600">Manage categories for your items.</p>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button onClick={fetchCategories} disabled={loading} variant="outline" size="icon" title="Refresh">
//               <RefreshCw className="h-4 w-4" />
//             </Button>
//             <div className="relative flex-1 w-72">
//               <Input
//                 type="text"
//                 placeholder="Search by name..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="pl-9 bg-white"
//               />
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             </div>
//             <Button onClick={() => navigate("/categories/new")} disabled={loading}>
//               <Plus className="h-4 w-4 mr-1" /> Create Category
//             </Button>
//           </div>
//         </div>

//         {loading ? (
//           <div className="space-y-2">
//             {[1, 2, 3].map((i) => (
//               <Skeleton key={i} className="h-10 w-full" />
//             ))}
//           </div>
//         ) : (
//           <div>
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>S.No</TableHead>
//                   <TableHead>Name</TableHead>
//                   <TableHead className="text-right">Actions</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {filteredCategories.length > 0 ? (
//                   filteredCategories.map((category, index) => (
//                     <TableRow key={category.id || index}>
//                       <TableCell className="font-mono">{index + 1}</TableCell>
//                       <TableCell className="font-medium">{category.name}</TableCell>
//                       <TableCell className="flex items-center justify-end gap-2">
//                         <Button
//                           variant="outline"
//                           size="icon"
//                           onClick={() => handleViewDetails(category)}
//                         >
//                           <Eye className="h-4 w-4" />
//                         </Button>
//                         <Button
//                           variant="outline"
//                           size="icon"
//                           onClick={() => navigate(`/categories/${category.id}/edit`)}
//                         >
//                           <Pencil className="h-4 w-4" />
//                         </Button>
//                         <Button
//                           variant="outline"
//                           size="icon"
//                           onClick={() => setDeleteId(category.id!)}
//                           className="text-red-600 hover:text-red-700 hover:bg-red-50"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </Button>
//                       </TableCell>
//                     </TableRow>
//                   ))
//                 ) : (
//                   <TableRow>
//                     <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
//                       No categories found.
//                     </TableCell>
//                   </TableRow>
//                 )}
//               </TableBody>
//             </Table>
//           </div>
//         )}
//         <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />
//         {/* View Details Dialog */}
//         <ViewDetailModal
//           open={isViewDialogOpen}
//           onClose={() => setIsViewDialogOpen(false)}
//           title="Category Details"
//         >
//           {selectedEntry && (
//             <div className="space-y-3 text-sm">
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">ID</span>
//                 <span className="font-medium">#{selectedEntry.id}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Name</span>
//                 <span className="font-medium">{selectedEntry.name}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Created At</span>
//                 <span className="font-medium">
//                   {new Date(selectedEntry.created_at || selectedEntry.createdAt).toLocaleString()}
//                 </span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-muted-foreground">Updated At</span>
//                 <span className="font-medium">
//                   {new Date(selectedEntry.updated_at || selectedEntry.updatedAt).toLocaleString()}
//                 </span>
//               </div>
//             </div>
//           )}
//         </ViewDetailModal>
//       </div>
//     </motion.div>
//   );
// };

// export default Categories;


// ===================================== SINGLE CATEGORY PAGE =======================================

import { useState, useEffect } from "react";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { categoriesApi } from "@/services/api/categories";
import type { Category } from "@/types";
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
import { Textarea } from "@/components/ui/textarea";

const Categories = () => {
  const { toast } = useToast();

  // list state
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // modals
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<Category | null>(null);

  // form state (merged from CategoryForm)
  const [formData, setFormData] = useState<Partial<Category>>({ name: "" });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await categoriesApi.getCategories();
      setCategories(data || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await categoriesApi.deleteCategory(deleteId);
      toast.success("Category deleted successfully");
      fetchCategories();
      setDeleteId(null);
      // if we were editing this one, reset form
      if (editingId === deleteId) handleCancel();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to delete category");
    }
  };

  // view details
  const handleViewDetails = (category: Category) => {
    setSelectedEntry(category);
    setIsViewDialogOpen(true);
  };

  // edit
  const handleEdit = (category: Category) => {
    setEditingId(category.id!);
    setFormData({ name: category.name, description: category.description });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const handleCancel = () => {
    setEditingId(null);
    setFormData({ name: "" });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      return toast.error("Please provide a name");
    }

    try {
      setFormLoading(true);
      if (editingId) {
        await categoriesApi.updateCategory(editingId, formData);
        toast.success("Category updated successfully");
      } else {
        await categoriesApi.createCategory(formData);
        toast.success("Category added successfully");
      }
      fetchCategories();
      handleCancel();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save category");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6">
        <div>
          <Heading level={2} className="text-slate-800">Item Categories</Heading>
          <p className="text-slate-600">Create and manage categories for your items.</p>
        </div>

        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* LEFT: Form */}
          <div className="lg:col-span-1">
            <form onSubmit={handleSubmit} className="sticky top-6">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                    {editingId ? "Edit Category" : "New Category"}
                  </h3>
                  {editingId && (
                    <Button type="button" variant="ghost" size="icon" onClick={handleCancel} title="Cancel edit">
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="name">Category Name <span className="text-red-500">*</span></Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Enter category name"
                    value={formData.name || ''}
                    onChange={handleChange}
                    required
                    disabled={formLoading}
                  />
                </div>


                <div className="space-y-1">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Enter description"
                    value={formData.description || ''}
                    onChange={handleChange}
                    disabled={formLoading}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t">
                  {editingId ? (
                    <>
                      <Button type="button" variant="outline" onClick={handleCancel} disabled={formLoading}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={formLoading}>
                        {formLoading ? "Updating..." : "Update"}
                      </Button>
                    </>
                  ) : (
                    <Button type="submit" disabled={formLoading} className="w-full">
                      <Plus className="h-4 w-4 mr-1" />
                      {formLoading ? "Creating..." : "Create Category"}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* RIGHT: List */}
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
              <Button onClick={fetchCategories} disabled={loading} variant="outline" size="icon" title="Refresh">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="rounded-2xl border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-">S.No</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right w-">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCategories.length > 0 ? (
                      filteredCategories.map((category, index) => (
                        <TableRow key={category.id} className={editingId === category.id ? "bg-muted/50" : ""}>
                          <TableCell className="font-mono">{index + 1}</TableCell>
                          <TableCell className="font-medium">{category.name}</TableCell>
                          <TableCell>{category.description}</TableCell>
                          <TableCell className="flex items-center justify-end gap-2">
                            <Button variant="outline" size="icon" onClick={() => handleViewDetails(category)} title="View">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => handleEdit(category)} title="Edit">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setDeleteId(category.id!)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-12 text-muted-foreground">
                          {searchTerm ? "No categories match your search." : "No categories found. Create one on the left."}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <DeleteConfirmModal open={deleteId !== null} onClose={() => setDeleteId(null)} onConfirm={handleDelete} />

        <ViewDetailModal
          open={isViewDialogOpen}
          onClose={() => setIsViewDialogOpen(false)}
          title="Category Details"
        >
          {selectedEntry && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">ID</span>
                <span className="font-mono font-medium bg-slate-100 px-2 rounded">#{selectedEntry.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{selectedEntry.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Description</span>
                <span className="font-medium">{selectedEntry.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created At</span>
                <span className="font-medium">
                  {selectedEntry.created_at
                    ? new Date(selectedEntry.created_at).toLocaleString()
                    : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Updated At</span>
                <span className="font-medium">
                  {selectedEntry.updated_at
                    ? new Date(selectedEntry.updated_at).toLocaleString()
                    : '-'}
                </span>
              </div>
            </div>
          )}
        </ViewDetailModal>
      </div>
    </motion.div>
  );
};

export default Categories;