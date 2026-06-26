import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Heading } from "@/components/ui/heading";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, User as UserIcon, Trash2, Plus, Minus, Box, X, UserPlus, CreditCard } from "lucide-react";
import type { Customer, Item } from "@/types";

export interface ItemWithStock extends Item {
  stock_quantity: number;
}

export interface CartItem {
  id?: number;
  item: ItemWithStock;
  quantity: number;
}

interface CartContentProps {
  cart: CartItem[];
  setCart: (cart: CartItem[]) => void;
  cartTotal: number;
  selectedCustomer: Customer | null;
  setSelectedCustomer: (customer: Customer | null) => void;
  setIsCustomerModalOpen: (isOpen: boolean) => void;
  updateQuantity: (itemId: number, delta: number) => void;
  removeFromCart: (itemId: number) => void;
  isMobile: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  onProceedCheckout: () => void;
}

const CartContent: React.FC<CartContentProps> = ({
  cart,
  setCart,
  cartTotal,
  selectedCustomer,
  setSelectedCustomer,
  setIsCustomerModalOpen,
  updateQuantity,
  removeFromCart,
  isMobile,
  setIsCartOpen,
  onProceedCheckout,
}) => {
  return (
    <>
      {/* Customer Selection */}
      <div className="p-4 bg-slate-50/50 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl">
              <UserIcon className="h-4 w-4 text-white" />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Customer</h3>
          </div>
          {isMobile && (
            <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(false)} className="rounded-full h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {selectedCustomer ? (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between p-3 bg-white rounded-xl border border-primary/20 shadow-sm"
          >
            <div>
              <p className="font-bold text-slate-900 text-sm">{selectedCustomer.name}</p>
              <p className="text-xs text-slate-500">{selectedCustomer.phone_number}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedCustomer(null)}
              className="h-7 w-7 rounded-full text-slate-400 hover:text-red-500"
            >
              <X className="h-3 w-3" />
            </Button>
          </motion.div>
        ) : (
          <Button
            onClick={() => setIsCustomerModalOpen(true)}
            className="w-full bg-white border-2 border-dashed border-slate-200 hover:border-primary hover:bg-slate-50 text-slate-600 rounded-xl py-5"
            variant="outline"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Select Customer
          </Button>
        )}
      </div>

      {/* Cart Listing */}
      <div className="flex-1 flex flex-col px-6 py-4 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <Heading level={6} className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-slate-400" /> Cart
            <Badge variant="outline">{cart.length}</Badge>
          </Heading>
          {cart.length > 0 && (
            <Button
              variant="ghost"
              className="text-xs text-red-500 font-bold p-0 hover:bg-transparent"
              onClick={() => setCart([])}
            >
              Clear All
            </Button>
          )}
        </div>

        <ScrollArea className="flex-1 -mx-2 px-2">
          <AnimatePresence initial={false}>
            {cart.length > 0 ? (
              <div className="space-y-3">
                {cart.map((item) => (
                  <motion.div
                    key={item.item.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 relative group"
                  >
                    <div className="bg-white p-2.5 rounded-xl shadow-sm">
                      <Box className="h-5 w-5 text-slate-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-800 truncate">{item.item.name}</p>
                      <p className="text-[10px] font-bold text-primary">
                        PKR {Number(item.item.base_price).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-100 p-1 shadow-sm">
                      <button
                        onClick={() => updateQuantity(item.item.id!, -1)}
                        className="p-1 hover:bg-slate-50 rounded-lg text-slate-400"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-bold text-slate-900 w-4 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.item.id!, 1)}
                        className="p-1 hover:bg-slate-50 rounded-lg text-slate-400"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.item.id!)}
                      className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center">
                <div className="bg-slate-50 p-6 rounded-full mb-4">
                  <ShoppingCart className="h-10 w-10 text-slate-200" />
                </div>
                <h4 className="text-slate-800 font-bold mb-1">Cart is Empty</h4>
                <p className="text-slate-400 text-xs px-4">Start adding items from the catalog.</p>
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>
      </div>

      {/* Footer: Summary & Actions */}
      <div className="p-6 lg:p-8 bg-slate-900 text-white rounded-t-[3rem] shadow-2xl">
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-center text-slate-400 text-sm font-medium">
            <span>Subtotal</span>
            <span>PKR {cartTotal.toLocaleString()}</span>
          </div>
          <div className="pt-4 border-t border-white/10 flex justify-between items-center">
            <span className="text-lg font-bold">Total</span>
            <span className="text-2xl font-black text-white">
              PKR {cartTotal.toLocaleString()}
            </span>
          </div>
        </div>

        <Button
          className="w-full h-14 rounded-full bg-white hover:bg-white/90 text-primary text-sm lg:text-lg font-bold shadow-2xl shadow-primary/20"
          onClick={onProceedCheckout}
          disabled={cart.length === 0 || !selectedCustomer}
        >
          <div className="flex items-center justify-center gap-3 w-full">
            <CreditCard className="h-5 w-5" />
            <span className="truncate">Proceed to Checkout</span>
          </div>
        </Button>
      </div>
    </>
  );
};

export default CartContent;
