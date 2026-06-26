import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { customersApi } from "@/services/api/customers";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Customer } from "@/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

const CustomerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: "",
    phone_number: "",
    address: "",
    city: "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    if (editId) {
      fetchCustomerData();
    }
  }, [editId]);

  const fetchCustomerData = async () => {
    try {
      setFetchLoading(true);
      const data = await customersApi.getCustomerById(editId || "");
      setFormData({
        ...data,
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch customer data");
      navigate("/staff/customers");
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

    if (!formData.name || !formData.phone_number) {
      return toast.error("Please provide a name and phone number");
    }

    try {
      setLoading(true);
      if (editId) {
        await customersApi.updateCustomer(editId, formData);
        toast.success("Customer updated successfully");
      } else {
        await customersApi.createCustomer(formData);
        toast.success("Customer added successfully");
      }
      navigate("/staff/customers");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save customer");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto" />
          <p className="mt-2 text-muted-foreground">Loading customer data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/staff/customers")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Customer</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update customer details." : "Create a new customer."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6 space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Contact Information
            </h3>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                  <Input type="text" id="name" name="name" placeholder="Enter full name" value={formData.name || ''} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="phone_number">Phone Number <span className="text-red-500">*</span></Label>
                  <Input type="text" id="phone_number" name="phone_number" placeholder="Enter phone number" value={formData.phone_number || ''} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="city">City</Label>
                <Input type="text" id="city" name="city" placeholder="Enter city" value={formData.city || ''} onChange={handleChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" name="address" placeholder="Enter address" value={formData.address || ''} onChange={handleChange} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Enter internal notes" value={formData.notes || ''} onChange={handleChange} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/staff/customers")} disabled={loading}>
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

export default CustomerForm;