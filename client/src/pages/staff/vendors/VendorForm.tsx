import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { vendorsApi } from "@/services/api/vendors";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import type { Vendor } from "@/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

const VendorForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id ? parseInt(id, 10) : null;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Vendor>>({ 
    name: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    if (editId) {
      fetchVendorData();
    }
  }, [editId]);

  const fetchVendorData = async () => {
    try {
      setFetchLoading(true);
      // We might need to fetch the vendor by ID, but wait, vendorsApi might not have getVendorById
      // Let's check vendorsApi if needed, or fetch all and find it. 
      // I'll fetch all and find the one since vendorsApi usually has getVendors().
      const data = await vendorsApi.getVendors();
      const vendor = data.find(v => v.id === editId);
      if (vendor) {
        setFormData({
          name: vendor.name,
          phone: vendor.phone,
          address: vendor.address,
        });
      } else {
        toast.error("Vendor not found");
        navigate("/staff/vendors");
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch vendor data");
      navigate("/staff/vendors");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: value 
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      return toast.error("Please provide vendor name");
    }

    try {
      setLoading(true);
      if (editId) {
        await vendorsApi.updateVendor(editId, formData);
        toast.success("Vendor updated successfully");
      } else {
        await vendorsApi.createVendor(formData);
        toast.success("Vendor added successfully");
      }
      navigate("/staff/vendors");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save vendor");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading vendor data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/staff/vendors")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Vendor</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update vendor details." : "Create a new vendor."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6 space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Vendor Details
            </h3>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="name">Name <span className="text-red-500">*</span></Label>
                  <Input type="text" id="name" name="name" placeholder="Vendor Name" value={formData.name || ''} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="phone">Phone <span className="text-red-500">*</span></Label>
                  <Input type="text" id="phone" name="phone" placeholder="Phone number" value={formData.phone || ''} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" name="address" placeholder="Address" value={formData.address || ''} onChange={handleChange} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/staff/vendors")} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (editId ? "Updating..." : "Creating...") : (editId ? "Update" : "Create")}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </motion.div>
  );
};

export default VendorForm;
