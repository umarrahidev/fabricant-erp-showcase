import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { expensesApi } from "@/services/api/expenses";
import { ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Expense } from "@/types";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";

const EXPENSE_CATEGORIES = [
  { value: "utility", label: "Utility" },
  { value: "salary", label: "Salary" },
  { value: "raw_material", label: "Raw Material" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other", label: "Other" },
];

const ExpenseForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id;

  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<Expense>>({ 
    title: "",
    amount: 0,
    expense_date: new Date().toISOString().split('T')[0],
    category: "other",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    if (editId) {
      fetchExpenseData();
    }
  }, [editId]);

  // 🟢 Fetch Expense Data
  const fetchExpenseData = async () => {
    try {
      setFetchLoading(true);
      const data = await expensesApi.getExpenseById(editId || "");
      setFormData({
        ...data,
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch expense data");
      navigate("/staff/expenses");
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
      [name]: value,
    }));
  };

  // 🟢 Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.amount || !formData.expense_date) {
      return toast.error("Please provide title, amount, and date");
    }

    try {
      setLoading(true);
      if (editId) {
        await expensesApi.updateExpense(editId, formData);
        toast.success("Expense updated successfully");
      } else {
        await expensesApi.createExpense(formData);
        toast.success("Expense recorded successfully");
      }
      navigate("/staff/expenses");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save expense");
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto" />
          <p className="mt-2 text-muted-foreground">Loading expense data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button onClick={() => navigate("/staff/expenses")} variant="outline" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>{editId ? "Edit" : "New"} Expense</Heading>
            <p className="text-muted-foreground">
              {editId ? "Update expense record." : "Record a new expense for the shop."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6 space-y-5">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1">
              Expense Details
            </h3>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="title">Title <span className="text-red-500">*</span></Label>
                  <Input type="text" id="title" name="title" placeholder="Enter title" value={formData.title || ''} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="amount">Amount <span className="text-red-500">*</span></Label>
                  <Input type="number" id="amount" name="amount" placeholder="Enter amount" value={formData.amount || 0} onChange={handleChange} step="0.01" required />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="expense_date">Date <span className="text-red-500">*</span></Label>
                  <Input type="date" id="expense_date" name="expense_date" value={formData.expense_date || ''} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => handleSelectChange("category", value)} >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Enter internal notes" value={formData.notes || ''} onChange={handleChange} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => navigate("/staff/expenses")} disabled={loading}>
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

export default ExpenseForm;