// client\src\pages\admin\staff\StaffForm.tsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { usersApi } from "@/services/api/users";
import { shopsApi } from "@/services/api/shops";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import type { User, Shop } from "@/types";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const StaffForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  // Password visibility state
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<Partial<User> & { password?: string }>({
    name: "",
    email: "",
    password: "",
    phone_number: "",
    role_id: 2, // Staff by default
    shop_id: null,
    status: true,
  });

  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  // fetch dependencies for shop dropdown and user data if edit mode is true
  useEffect(() => {
    fetchShops();
    if (editId) {
      fetchUserById();
    }
  }, [editId]);

  // Fetch Shops
  const fetchShops = async () => {
    try {
      const data = await shopsApi.getShops();
      setShops(data || []);
    } catch (error) {
      toast.error("Failed to load shops");
    }
  };

  // fetch user data if edit mode is true
  const fetchUserById = async () => {
    try {
      setFetchLoading(true);
      const data = await usersApi.getUserById(editId || "");
      setFormData({
        ...data,
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch user data");
      navigate("/admin/staffs");
    } finally {
      setFetchLoading(false);
    }
  };

  // handle form input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // 🟢 Handle form select change
  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value === "null" ? null : (name === "role_id" ? Number(value) : value),
    }));
  };

  // 🟢 handle form checkbox change
  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      status: checked,
    }));
  };

  // 🟢 Handle form submit using API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      return toast.error("Please provide name and email");
    }
    if (!editId && !formData.password) {
      return toast.error("Password is required for new users");
    }

    try {
      setLoading(true);
      if (editId) {
        // If password is blank, don't send it to preserve existing
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password; // To make password optional during update
        await usersApi.updateUser(editId, updateData);
        toast.success("Staff updated successfully");
      } else {
        await usersApi.createUser(formData);
        toast.success("Staff added successfully");
      }
      navigate("/admin/staffs");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading user data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/admin/staffs")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Staff / User</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update staff details and access." : "Register a new staff member."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl space-y-8">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-matte space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Account Information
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                  <Input type="email" id="email" name="email" placeholder="Enter email" value={formData.email || ''} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="password">
                    Password {editId ? "" : <span className="text-red-500">*</span>}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      placeholder={editId ? "Cannot change from here" : "Enter password"}
                      value={formData.password || ''}
                      onChange={handleChange}
                      required={!editId}
                      minLength={6}
                      disabled={!!editId}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm hover:text-slate-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {editId && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Password changes must be done via "Reset Password" flow
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="role_id">Role <span className="text-red-500">*</span></Label>
                  <Input
                    type="text"
                    id="role_id"
                    name="role_id"
                    value="Staff"
                    disabled
                    className="bg-muted"
                  />
                  <Input type="hidden" name="role_id" value="2" />
                  <p className="text-xs text-muted-foreground mt-1">Role is fixed as Staff for this form.</p>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="shop_id">Assigned Shop</Label>
                  <Select value={formData.shop_id ? String(formData.shop_id) : "null"} onValueChange={(value) => handleSelectChange("shop_id", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Shop" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="null">None (Global Admin)</SelectItem>
                      {shops.map((s) => (
                        <SelectItem key={s.id} value={s.id!}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">Assigning a shop restricts the user to logic only in that shop.</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <Checkbox id="status" checked={formData.status} onCheckedChange={handleCheckboxChange} />
                <Label htmlFor="status" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Account is Active
                </Label>
              </div>

            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/admin/staffs")} disabled={loading}>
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

export default StaffForm;