import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  ShoppingCart,
  Box,
  Tags,
  UserPlus,
  Loader2,
  Banknote,
  Landmark,
  Printer,
} from "lucide-react";
import InvoicePDF from "@/components/InvoicePDF";
import { itemsApi } from "@/services/api/items";
import { categoriesApi } from "@/services/api/categories";
import { customersApi } from "@/services/api/customers";
import { inventoryApi } from "@/services/api/inventory";
import { ordersApi } from "@/services/api/orders";
import type { Category, Customer } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { pdf } from "@react-pdf/renderer";
import { ViewDetailModal } from "@/components/ViewDetailModal";
import { useNavigate } from "react-router-dom";

// Import the extracted CartSidebar and its types
import CartSidebar, { type ItemWithStock, type CartItem } from "@/components/CartSidebar";

// 🟢 PDF Styles (80mm width thermal receipt)
// PDF Styles and Document moved to @/components/InvoicePDF.tsx

const POS = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<ItemWithStock[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // States for POS
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | "all">("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "BANK">("CASH");

  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [isCartOpen, setIsCartOpen] = useState(true); // Default to true on desktop

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, []);

  // 🟢 Fetch Initial Data
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [itemsData, categoriesData, customersData, inventoryData] = await Promise.all([
        itemsApi.getItems(),
        categoriesApi.getCategories(),
        customersApi.getCustomers(),
        inventoryApi.getInventory(),
      ]);

      const mergedItems = (itemsData || []).map(item => {
        const inv = (inventoryData || []).find(i => i.item_id === item.id);
        return {
          ...item,
          stock_quantity: inv ? inv.stock_quantity : 0
        };
      });

      setItems(mergedItems);
      setCategories(categoriesData || []);
      setCustomers(customersData || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  // Filtered Items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategoryId === "all" ||
        (item.category_id && item.category_id.toString() === selectedCategoryId);
      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, selectedCategoryId]);

  // Cart Logic
  const addToCart = (item: ItemWithStock) => {
    if (item.stock_quantity <= 0) {
      toast.error("Out of Stock");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.item.id === item.id);
      if (existing) {
        if (existing.quantity >= item.stock_quantity) {
          toast.error("Stock Limit");
          return prev;
        }
        return prev.map((item) =>
          item.item.id === item.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { item, quantity: 1 }];
    });

    if (isMobile) {
      toast.success("Added to cart");
    }
  };

  const removeFromCart = (itemId: number) => {
    setCart((prev) => prev.filter((item) => item.item.id !== itemId));
  };

  // Update Quantity
  const updateQuantity = (itemId: number, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.item.id === itemId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return item;
          if (newQty > item.item.stock_quantity) {
            toast.error("Stock Limit");
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + Number(item.item.base_price) * item.quantity, 0);
  }, [cart]);

  // Handle Checkout
  const handleProceedCheckout = () => {
    if (!selectedCustomer) {
      toast.error("Required: Select a customer first");
      return;
    }
    if (cart.length === 0) {
      toast.error("Empty Cart");
      return;
    }
    setIsPaymentModalOpen(true);
  };

  // Generate Invoice
  const handlePayment = async () => {
    try {
      setProcessing(true);
      const today = new Date().toISOString().split("T")[0];

      const payload = {
        customer_id: selectedCustomer!.id,
        order_date: today,
        delivery_date: today,
        advance_amount: cartTotal,
        payment_method: paymentMethod,
        notes: "POS Sale",
        items: cart.map((item) => ({
          item_id: item.item.id,
          quantity: item.quantity,
          unit_price: Number(item.item.base_price),
          description: "POS Sale",
        })),
      };

      const res = await ordersApi.createOrder(payload) as any;
      toast.success("Sale completed successfully");
      await generateInvoice(res.completedOrder || res);

      setCart([]);
      setSelectedCustomer(null);
      setPaymentMethod("CASH");
      setIsPaymentModalOpen(false);

      if (isMobile) {
        setIsCartOpen(false);
      }
      fetchInitialData(); // Refresh stock
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Payment failed");
    } finally {
      setProcessing(false);
    }
  };

  // PDF Generation
  const generateInvoice = async (sale: any) => {
    try {
      const blob = await pdf(
        <InvoicePDF
          order={sale}
          items={cart.map((c) => ({
            name: c.item.name,
            quantity: c.quantity,
            unit_price: c.item.base_price,
          }))}
          total={cartTotal}
          customer={selectedCustomer}
          paymentMethod={paymentMethod}
        />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      console.error("Failed to generate PDF", error);
      toast.error("Failed to generate PDF");
    }
  };

  // ================== Customer Modal Component ==================
  const CustomerModal = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredCustomersList, setFilteredCustomersList] = useState<Customer[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
      if (isCustomerModalOpen) {
        setFilteredCustomersList(customers);
      }
    }, [isCustomerModalOpen, customers]);

    useEffect(() => {
      const debounce = setTimeout(() => {
        if (searchTerm) {
          const filtered = customers.filter(
            (c) =>
              c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              (c.phone_number && c.phone_number.includes(searchTerm))
          );
          setFilteredCustomersList(filtered);
        } else {
          setFilteredCustomersList(customers);
        }
        setSearching(false);
      }, 300);

      setSearching(true);
      return () => clearTimeout(debounce);
    }, [searchTerm, customers]);

    return (
      <ViewDetailModal
        open={isCustomerModalOpen}
        onClose={() => {
          setIsCustomerModalOpen(false);
          setSearchTerm("");
        }}
        title="Select Customer"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Search by name or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                autoFocus
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            </div>

            <Button onClick={() => navigate("/staff/customers")} className="gap-2 whitespace-nowrap">
              <UserPlus className="h-4 w-4" />
              New Customer
            </Button>
          </div>

          <div className="max-h-96 overflow-y-auto pr-2">
            {searching ? (
              <div className="text-center py-8">
                <Loader2 className="animate-spin mx-auto h-6 w-6 text-primary" />
              </div>
            ) : filteredCustomersList.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">No customer found</div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredCustomersList.map((customer) => (
                  <motion.div
                    key={customer.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => {
                      setSelectedCustomer(customer);
                      setIsCustomerModalOpen(false);
                      setSearchTerm("");
                    }}
                    className="p-3 border rounded-xl hover:border-primary hover:bg-slate-50 cursor-pointer transition-colors shadow-sm"
                  >
                    <p className="font-semibold text-sm text-slate-900">{customer.name}</p>
                    <p className="text-xs text-slate-500 mt-1">{customer.phone_number || "No Phone"}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ViewDetailModal>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] gap-6 overflow-hidden relative">
      {/* Left Panel: Catalog */}
      <div className="flex-1 flex flex-col space-y-4 transition-all duration-300">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1">
            <Input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-11 bg-white"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          </div>
          <Button variant="outline" onClick={fetchInitialData}>
            <Tags className="h-4 w-4 mr-2" /> Refresh
          </Button>
        </div>

        {/* Categories Bar */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <Button
            variant={selectedCategoryId === "all" ? "primary" : "outline"}
            size="sm"
            onClick={() => setSelectedCategoryId("all")}
            className="rounded-full shrink-0"
          >
            All Items
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategoryId === cat.id!.toString() ? "primary" : "outline"}
              size="sm"
              onClick={() => setSelectedCategoryId(cat.id!.toString())}
              className="rounded-full shrink-0 whitespace-nowrap"
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Items Grid */}
        <ScrollArea className="flex-1 pr-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="h-48 rounded-[2rem]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => addToCart(item)}
                  className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden flex flex-col"
                >
                  {item.stock_quantity <= 0 && (
                    <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-20 flex items-center justify-center rounded-xl">
                      <Badge variant="destructive" className="uppercase tracking-widest py-0.5 px-2 text-[9px]">
                        Out of Stock
                      </Badge>
                    </div>
                  )}

                  <div className="flex justify-between items-start mb-2">
                    <div className="bg-slate-50 p-1.5 rounded-xl group-hover:bg-primary/10 transition-colors">
                      <Box className="h-4 w-4 text-slate-400 group-hover:text-primary" />
                    </div>
                    <Badge variant="secondary" className=" text-[8px] font-bold text-slate-500 truncate">
                      {categories.find((c) => c.id === item.category_id)?.name || "General"}
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-xs text-slate-800 mb-1 flex-1 line-clamp-2">{item.name}</h3>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-50 mt-auto">
                    <div>
                      <span className="text-[8px] text-slate-400 block font-semibold uppercase tracking-wider">Price</span>
                      <span className="text-sm font-black text-slate-900">
                        PKR {Number(item.base_price).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[8px] text-slate-400 block font-semibold uppercase tracking-wider">Stock</span>
                      <span className={`text-[10px] font-bold ${item.stock_quantity < 5 ? "text-red-500" : "text-emerald-500"}`}>
                        {item.stock_quantity} {item.unit}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* POS Sidebar - Desktop Sliding Cart */}
      {!isMobile && (
        <AnimatePresence>
          {isCartOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0, marginLeft: 0 }}
              animate={{ width: 400, opacity: 1, marginLeft: 24 }} // 24px = gap-6
              exit={{ width: 0, opacity: 0, marginLeft: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="shrink-0 flex flex-col bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden h-full"
            >
              <div className="w-[400px] h-full flex flex-col">
                <CartSidebar
                  cart={cart}
                  setCart={setCart}
                  cartTotal={cartTotal}
                  selectedCustomer={selectedCustomer}
                  setSelectedCustomer={setSelectedCustomer}
                  setIsCustomerModalOpen={setIsCustomerModalOpen}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  isMobile={isMobile}
                  setIsCartOpen={setIsCartOpen}
                  onProceedCheckout={handleProceedCheckout}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Desktop Floating Cart Toggle Button */}
      {!isMobile && (
        <motion.div className="fixed bottom-8 right-8 z-40">
          <Button
            onClick={() => setIsCartOpen(!isCartOpen)}
            className="h-12 w-12 rounded-full shadow-2xl relative bg-primary hover:bg-primary/90 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          >
            <ShoppingCart className="h-12 w-12" />
            {cart.length > 0 && (
              <Badge className="absolute -top-2 -right-2 bg-red-500 text-white border-2 border-white rounded-full min-w-[24px] h-6 flex items-center justify-center p-0 text-xs">
                {cart.length}
              </Badge>
            )}
          </Button>
        </motion.div>
      )}

      {/* Mobile Cart Button */}
      {isMobile && cart.length > 0 && !isCartOpen && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-6 left-6 right-6 z-40"
        >
          <Button
            size="lg"
            className="w-full h-14 rounded-full shadow-2xl text-lg font-bold flex justify-between px-6"
            onClick={() => setIsCartOpen(true)}
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <span>{cart.length} items</span>
            </div>
            <span>PKR {cartTotal.toLocaleString()}</span>
          </Button>
        </motion.div>
      )}

      {/* Cart Sheet - Mobile */}
      {isMobile && isCartOpen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <CartSidebar
            cart={cart}
            setCart={setCart}
            cartTotal={cartTotal}
            selectedCustomer={selectedCustomer}
            setSelectedCustomer={setSelectedCustomer}
            setIsCustomerModalOpen={setIsCustomerModalOpen}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            isMobile={isMobile}
            setIsCartOpen={setIsCartOpen}
            onProceedCheckout={handleProceedCheckout}
          />
        </div>
      )}

      <CustomerModal />

      {/* Payment Method Modal */}
      <ViewDetailModal
        open={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Complete Purchase"
      >
        <div className="space-y-6 pt-2">
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
            <div className="flex justify-between text-sm font-medium">
              <span className="text-slate-500">Subtotal</span>
              <span className="text-slate-800">PKR {cartTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-slate-200">
              <span className="font-bold text-slate-800">Grand Total</span>
              <span className="text-xl font-black text-primary">PKR {cartTotal.toLocaleString()}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase mb-3 tracking-wider">Payment Method</p>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={paymentMethod === "CASH" ? "primary" : "outline"}
                className={`h-12 border-2 ${paymentMethod === "CASH" ? "border-primary/20" : "border-slate-200 text-slate-600"}`}
                onClick={() => setPaymentMethod("CASH")}
              >
                <Banknote className="h-4 w-4 mr-2" /> Cash
              </Button>
              <Button
                variant={paymentMethod === "BANK" ? "primary" : "outline"}
                className={`h-12 border-2 ${paymentMethod === "BANK" ? "border-primary/20" : "border-slate-200 text-slate-600"}`}
                onClick={() => setPaymentMethod("BANK")}
              >
                <Landmark className="h-4 w-4 mr-2" /> Bank
              </Button>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <Button
              className="flex-1 h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20"
              onClick={handlePayment}
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="animate-spin h-5 w-5 mr-2" /> Processing...
                </>
              ) : (
                "Pay & Print Slip"
              )}
            </Button>
            <Button
              variant="outline"
              className="h-14 w-14 p-0 rounded-2xl border-2 border-slate-200 text-slate-500 hover:text-primary hover:border-primary/20"
              onClick={() => {
                const printPreview = async () => {
                  try {
                    const blob = await pdf(
                      <InvoicePDF
                        order={{ order_number: "PREVIEW-" + Date.now().toString().slice(-4) }}
                        items={cart.map((c) => ({
                          name: c.item.name,
                          quantity: c.quantity,
                          unit_price: c.item.base_price,
                        }))}
                        total={cartTotal}
                        customer={selectedCustomer}
                        paymentMethod={paymentMethod}
                      />
                    ).toBlob();
                    const url = URL.createObjectURL(blob);
                    window.open(url, "_blank");
                  } catch (error) {
                    console.error("Failed to preview PDF", error);
                  }
                };
                printPreview();
              }}
              title="Print Preview"
            >
              <Printer className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </ViewDetailModal>
    </div>
  );
};

export default POS;