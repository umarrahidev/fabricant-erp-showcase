import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { shopsApi } from "@/services/api/shops";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import type { Shop } from "@/types";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const ShopForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Shop>>({ 
    name: "",
    location: "",
    image_url: "",
    status: true,
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    if (editId) {
      fetchShopData();
    }
  }, [editId]);

  const fetchShopData = async () => {
    try {
      setFetchLoading(true);
      const data = await shopsApi.getShopById(editId || "");
      setFormData({
        ...data,
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch shop data");
      navigate("/admin/shops");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === "checkbox" ? checked : value 
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      status: checked,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      return toast.error("Please provide a name for the shop");
    }

    try {
      setLoading(true);
      if (editId) {
        await shopsApi.updateShop(editId, formData);
        toast.success("Shop updated successfully");
      } else {
        await shopsApi.createShop(formData);
        toast.success("Shop added successfully");
      }
      navigate("/admin/shops");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save shop");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading shop data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/admin/shops")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Shop</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update shop details." : "Register a new branch or shop."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Shop Information
            </h3>
            <div className="space-y-5">
              <div className="space-y-1">
                <Label htmlFor="name">Shop Name <span className="text-red-500">*</span></Label>
                <Input type="text" id="name" name="name" placeholder="Enter shop name" value={formData.name || ''} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="location">Location <span className="text-red-500">*</span></Label>
                <Input type="text" id="location" name="location" placeholder="Enter location" value={formData.location || ''} onChange={handleChange} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="image_url">Image URL</Label>
                <Input type="url" id="image_url" name="image_url" placeholder="https://example.com/image.jpg" value={formData.image_url || ''} onChange={handleChange} />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="status" checked={formData.status !== false} onCheckedChange={handleCheckboxChange} />
                <Label htmlFor="status" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Shop is Active
                </Label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/admin/shops")} disabled={loading}>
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

export default ShopForm;