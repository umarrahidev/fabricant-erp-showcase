import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Heading } from "@/components/ui/heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { purchasesApi } from "@/services/api/purchase-orders";
import { vendorsApi } from "@/services/api/vendors";
import { itemsApi } from "@/services/api/items";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Vendor, Item } from "@/types";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import SearchSelect from "@/components/ui/search-select";

// -----------------------------------------------------------------
// Local type for a purchase line-item (maps to PurchaseItem on server)
// -----------------------------------------------------------------
interface PurchaseLineItem {
  item_id: number | "";   // FK → items.id
  quantity: number | "";
  unit_cost: number | "";
}

const emptyLineItem = (): PurchaseLineItem => ({
  item_id: "",
  quantity: "",
  unit_cost: "",
});


const PurchaseOrderForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const editId = id ? parseInt(id, 10) : null;

  const { toast } = useToast();

  const [vendorId, setVendorId] = useState<number | "">("");
  const [purchaseDate, setPurchaseDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [notes, setNotes] = useState("");
  const [lineItems, setLineItems] = useState<PurchaseLineItem[]>([
    emptyLineItem(),
  ]);

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  // ----- Data fetchers -----

  const fetchInitialData = async () => {
    try {
      setFetchLoading(true);

      const [vendorData, itemData] = await Promise.all([
        vendorsApi.getVendors(),
        itemsApi.getItems(),
      ]);
      setVendors(vendorData || []);
      setItems(itemData || []);

      if (editId) {
        const pDetails = await purchasesApi.getPurchase(editId);
        if (pDetails) {
          setVendorId(pDetails.vendor_id);
          setPurchaseDate(
            new Date(pDetails.date).toISOString().split("T")[0]
          );
          setNotes(pDetails.notes || "");

          if (pDetails.PurchaseOrderItems && pDetails.PurchaseOrderItems.length > 0) {
            setLineItems(
              pDetails.PurchaseOrderItems.map(
                (pi: any): PurchaseLineItem => ({
                  item_id: pi.item_id,
                  quantity: Number(pi.quantity),
                  unit_cost: Number(pi.unit_cost),
                })
              )
            );
          }
        }
      }
    } catch (error: any) {
      toast.error("Failed to load necessary data");
      if (editId) navigate("/staff/purchases");
    } finally {
      setFetchLoading(false);
    }
  };

  // ----- Line-item handlers -----

  const handleAddLineItem = () => {
    setLineItems((prev) => [...prev, emptyLineItem()]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      return updated.length > 0 ? updated : [emptyLineItem()];
    });
  };

  const handleLineItemChange = (
    index: number,
    field: keyof PurchaseLineItem,
    value: number | ""
  ) => {
    setLineItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // ----- Totals -----

  const calculateTotal = () =>
    lineItems.reduce((sum, item) => {
      const q = Number(item.quantity) || 0;
      const c = Number(item.unit_cost) || 0;
      return sum + q * c;
    }, 0);

  // ----- Submit -----

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!vendorId) return toast.error("Please select a vendor");
    if (!purchaseDate) return toast.error("Please select a purchase date");

    const validItems = lineItems.filter(
      (item) => item.item_id !== "" && item.quantity !== "" && item.unit_cost !== ""
    );
    if (validItems.length === 0) {
      return toast.error(
        "Please add at least one valid item (item ID required)"
      );
    }

    try {
      setLoading(true);

      const payload = {
        vendor_id: Number(vendorId),
        date: purchaseDate,
        notes,
        total_amount: calculateTotal(),
        items: validItems.map((item) => ({
          item_id: Number(item.item_id),
          quantity: Number(item.quantity),
          unit_cost: Number(item.unit_cost),
        })),
      };

      if (editId) {
        await purchasesApi.createPurchase(payload);
        toast.success("Purchase updated successfully");
      } else {
        await purchasesApi.createPurchase(payload);
        toast.success("Purchase order created successfully");
      }

      navigate("/staff/purchases");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to save purchase order"
      );
    } finally {
      setLoading(false);
    }
  };

  // ----- Loading state -----

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="animate-spin h-8 w-8 mx-auto" />
          <p className="mt-2 text-muted-foreground">Loading form data...</p>
        </div>
      </div>
    );
  }

  // ----- Render -----

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Button
            onClick={() => navigate("/staff/purchases")}
            variant="outline"
            size="icon"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <Heading level={2}>
              {editId ? "Edit" : "New"} Purchase Order
            </Heading>
            <p className="text-muted-foreground">
              {editId
                ? "Update purchase order details."
                : "Create a new purchase order for stock."}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="p-6 space-y-5">
            {/* ── General Details ── */}
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest border-b pb-1 mb-5">
                General Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="vendor">
                    Vendor / Supplier <span className="text-red-500">*</span>
                  </Label>
                  <SearchSelect
                    options={vendors.map((v) => ({
                      label: v.name,
                      value: v.id!.toString(),
                    }))}
                    value={vendorId?.toString()}
                    placeholder="Select Vendor"
                    onChange={(value) => setVendorId(Number(value))}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="purchaseDate">
                    Purchase Date <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    id="purchaseDate"
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1 mt-4">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Optional notes or references"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* ── Purchase Items ── */}
            <div>
              <div className="flex items-center justify-between border-b pb-1 mb-5">
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">
                  Purchase Items
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddLineItem}
                >
                  <Plus className="h-4 w-4 mr-1" /> Add Item
                </Button>
              </div>

              <div className="space-y-4">
                {lineItems.map((lineItem, index) => (
                  <div
                    key={index}
                    className="flex flex-col md:flex-row gap-4 items-start md:items-end p-4 border rounded-lg bg-slate-50/50"
                  >
                    {/* Item */}
                    <div className="flex-1 space-y-1 min-w-[160px]">
                      <Label>
                        Item <span className="text-red-500">*</span>
                      </Label>
                      <SearchSelect
                        options={items.map((item) => ({
                          label: item.name,
                          value: item.id!.toString(),
                        }))}
                        value={lineItem.item_id?.toString()}
                        placeholder="Select Item"
                        onChange={(value) =>
                          handleLineItemChange(index, "item_id", Number(value))
                        }
                      />
                    </div>

                    {/* Quantity */}
                    <div className="w-full md:w-32 space-y-1">
                      <Label>
                        Quantity <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={lineItem.quantity || ""}
                        onChange={(e) =>
                          handleLineItemChange(
                            index,
                            "quantity",
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                        required
                      />
                    </div>

                    {/* Unit Cost */}
                    <div className="w-full md:w-32 space-y-1">
                      <Label>
                        Unit Cost <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Cost"
                        value={lineItem.unit_cost || ""}
                        onChange={(e) =>
                          handleLineItemChange(
                            index,
                            "unit_cost",
                            e.target.value ? Number(e.target.value) : ""
                          )
                        }
                        required
                      />
                    </div>

                    {/* Row Total */}
                    <div className="w-full md:w-28 space-y-1">
                      <Label>Total</Label>
                      <div className="h-10 flex items-center px-3 bg-muted rounded-md border text-sm font-medium">
                        PKR {" "}
                        {(
                          (Number(lineItem.quantity) || 0) *
                          (Number(lineItem.unit_cost) || 0)
                        ).toFixed(2)}
                      </div>
                    </div>

                    {/* Remove */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 w-full md:w-10 h-10 shrink-0"
                      onClick={() => handleRemoveLineItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Grand Total */}
              <div className="flex justify-end pt-4 border-t mt-4">
                <div className="text-xl font-semibold">
                  Total Amount:{" "}
                  <span className="text-primary">
                    PKR {calculateTotal().toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Form Actions ── */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/staff/purchases")}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading
                  ? editId
                    ? "Updating..."
                    : "Creating..."
                  : editId
                    ? "Update"
                    : "Create"}
              </Button>
            </div>
          </Card>
        </form>
      </div>
    </motion.div>
  );
};

export default PurchaseOrderForm;
