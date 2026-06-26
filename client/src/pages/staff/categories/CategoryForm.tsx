// import { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { Heading } from "@/components/ui/heading";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { useToast } from "@/components/ui/use-toast";
// import { categoriesApi } from "@/services/api/categories";
// import { ArrowLeft } from "lucide-react";
// import { motion } from "framer-motion";
// import type { Category } from "@/types";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";

// const CategoryForm = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const editId = id;

//   const { toast } = useToast();

//   const [formData, setFormData] = useState<Partial<Category>>({ name: "" });

//   const [loading, setLoading] = useState(false);
//   const [fetchLoading, setFetchLoading] = useState(false);

//   useEffect(() => {
//     if (editId) {
//       fetchCategoryData();
//     }
//   }, [editId]);

//   const fetchCategoryData = async () => {
//     try {
//       setFetchLoading(true);
//       const data = await categoriesApi.getCategoryById(editId || "");
//       setFormData(data);
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to fetch category data");
//       navigate("/categories");
//     } finally {
//       setFetchLoading(false);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!formData.name) {
//       return toast.error("Please provide a name");
//     }

//     try {
//       setLoading(true);
//       if (editId) {
//         await categoriesApi.updateCategory(editId, formData);
//         toast.success("Category updated successfully");
//       } else {
//         await categoriesApi.createCategory(formData);
//         toast.success("Category added successfully");
//       }
//       navigate("/categories");
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to save category");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetchLoading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
//           <p className="mt-2 text-muted-foreground">Loading category data...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
//       <div className="space-y-6 max-w-2xl mx-auto">
//         <div className="flex items-center gap-3 mb-8">
//           <Button onClick={() => navigate("/categories")} variant="outline" size="icon">
//             <ArrowLeft className="h-5 w-5" />
//           </Button>
//           <div>
//             <Heading level={2}>{editId ? "Edit" : "New"} Category</Heading>
//             <p className="text-muted-foreground">
//               {editId ? "Update category details." : "Create a new category."}
//             </p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
//           <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
//             <div className="space-y-5">
//               <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
//                 Category Information
//               </h3>
//               <div className="space-y-1">
//                 <Label htmlFor="name">Category Name</Label>
//                 <Input type="text" id="name" name="name" placeholder="Enter category name" value={formData.name || ''} onChange={handleChange} required />
//               </div>
//             </div>

//             <div className="flex justify-end gap-3 pt-4 border-t">
//               <Button type="button" variant="outline" onClick={() => navigate("/categories")} disabled={loading}>
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={loading}>
//                 {loading ? (editId ? "Updating..." : "Creating...") : (editId ? "Update" : "Create")}
//               </Button>
//             </div>
//           </div>
//         </form>
//       </div>
//     </motion.div>
//   );
// };

// export default CategoryForm;
