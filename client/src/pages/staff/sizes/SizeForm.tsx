// import { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { Heading } from "@/components/ui/heading";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { useToast } from "@/components/ui/use-toast";
// import { sizesApi } from "@/services/api/sizes";
// import { ArrowLeft } from "lucide-react";
// import { motion } from "framer-motion";
// import type { Size } from "@/types";
// import { Label } from "@/components/ui/label";

// const SizeForm = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const editId = id;

//   const { toast } = useToast();

//   const [formData, setFormData] = useState<Partial<Size>>({ name: "" });

//   const [loading, setLoading] = useState(false);
//   const [fetchLoading, setFetchLoading] = useState(false);

//   useEffect(() => {
//     if (editId) {
//       fetchSizeData();
//     }
//   }, [editId]);

//   const fetchSizeData = async () => {
//     try {
//       setFetchLoading(true);
//       const data = await sizesApi.getSizeById(editId || "");
//       setFormData(data);
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to fetch size data");
//       navigate("/sizes");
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
//         await sizesApi.updateSize(editId, formData);
//         toast.success("Size updated successfully");
//       } else {
//         await sizesApi.createSize(formData);
//         toast.success("Size added successfully");
//       }
//       navigate("/sizes");
//     } catch (error: any) {
//       toast.error(error?.response?.data?.message || "Failed to save size");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetchLoading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <div className="text-center">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
//           <p className="mt-2 text-muted-foreground">Loading size data...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
//       <div className="space-y-6 max-w-2xl mx-auto">
//         <div className="flex items-center gap-3 mb-8">
//           <Button onClick={() => navigate("/sizes")} variant="outline" size="icon">
//             <ArrowLeft className="h-5 w-5" />
//           </Button>
//           <div>
//             <Heading level={2}>{editId ? "Edit" : "New"} Size</Heading>
//             <p className="text-muted-foreground">
//               {editId ? "Update size details." : "Create a new size."}
//             </p>
//           </div>
//         </div>

//         <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
//           <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
//             <div className="space-y-5">
//               <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
//                 Size Information
//               </h3>
//               <div className="space-y-1">
//                 <Label htmlFor="name">Size Name</Label>
//                 <Input type="text" id="name" name="name" placeholder="10x5" value={formData.name || ''} onChange={handleChange} required />
//               </div>
//             </div>

//             <div className="flex justify-end gap-3 pt-4 border-t">
//               <Button type="button" variant="outline" onClick={() => navigate("/sizes")} disabled={loading}>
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

// export default SizeForm;