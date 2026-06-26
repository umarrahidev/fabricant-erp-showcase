import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { itemsApi } from "@/services/api/items";
import { categoriesApi } from "@/services/api/categories";
import { sizesApi } from "@/services/api/sizes";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Item, Category, Size } from "@/types";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Item>>({
    name: "",
    unit: "PCS",
    base_price: 0,
    description: "",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    fetchDependencies();
    if (editId) {
      fetchProductData();
    }
  }, [editId]);

  const fetchDependencies = async () => {
    try {
      const [catData, sizeData] = await Promise.all([
        categoriesApi.getCategories(),
        sizesApi.getSizes()
      ]);
      console.log("Categories >>> ", catData)
      console.log("Sizes >>> ", sizeData)
      setCategories(catData || []);
      setSizes(sizeData || []);
    } catch (error) {
      toast.error("Failed to load dependencies");
    }
  }

  // 🟢 Fetch Item Data
  const fetchProductData = async () => {
    try {
      setFetchLoading(true);
      const data = await itemsApi.getItemById(editId || "");
      setFormData({
        ...data,
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch item data");
      navigate("/staff/items");
    } finally {
      setFetchLoading(false);
    }
  };

  // 🟢 Handle Change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value
    }));
  };

  // 🟢 Handle Select Change
  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value === "" || value === "null" ? null : Number(value) || value,
    }));
  };

  // 🟢 Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || formData.base_price === undefined) {
      return toast.error("Please provide a name and base price");
    }

    try {
      setLoading(true);
      if (editId) {
        await itemsApi.updateItem(editId, formData);
        toast.success("Item updated successfully");
      } else {
        await itemsApi.createItem(formData);
        toast.success("Item added successfully");
      }
      navigate("/staff/items");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save item");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin mx-auto" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/staff/items")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Item</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update item details." : "Create a new item."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              General Information
            </h3>
            <div className="space-y-5">
              <div className="space-y-1">
                <Label htmlFor="name">Item Name <span className="text-red-500">*</span></Label>
                <Input type="text" id="name" name="name" placeholder="Enter item name" value={formData.name || ''} onChange={handleChange} required />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="category_id">Category <span className="text-red-500">*</span></Label>
                  <Select value={formData.category_id ? String(formData.category_id) : ""} onValueChange={(value) => handleSelectChange("category_id", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="size_id">Size <span className="text-red-500">*</span></Label>
                  <Select value={formData.size_id ? String(formData.size_id) : ""} onValueChange={(value) => handleSelectChange("size_id", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Size" />
                    </SelectTrigger>
                    <SelectContent>
                      {sizes.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="unit">Unit <span className="text-red-500">*</span></Label>
                  <Select value={formData.unit ? String(formData.unit) : ""} onValueChange={(value) => handleSelectChange("unit", value.toLowerCase())}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pcs">pcs</SelectItem>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="ft">ft</SelectItem>
                      <SelectItem value="sqft">sqft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="base_price">Base Price <span className="text-red-500">*</span></Label>
                  <Input type="number" id="base_price" name="base_price" placeholder="Enter base price" value={formData.base_price || 0} onChange={handleChange} step="0.01" required />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" placeholder="Enter item description" value={formData.description || ''} onChange={handleChange} />
              </div>
            </div>

            
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/staff/items")} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (editId ? "Updating..." : "Creating...") : (editId ? "Update" : "Create")}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default ProductForm;