import React from "react";
import { toast, useToast } from "./use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Info,
  Loader2,
  AlertTriangle,
  Check
} from "lucide-react";
import { cn } from "../../lib/utils";

export const Toaster: React.FC = () => {
  const { toasts } = useToast();

  const getToastStyles = (type: string) => {
    switch (type) {
      case "success":
        return {
          bg: "bg-gray-900",
          text: "text-gray-50",
          icon: <Check className="h-4 w-4 text-green-500" />
        };
      case "error":
        return {
          bg: "bg-gray-900",
          text: "text-gray-50",
          icon: <AlertCircle className="h-4 w-4 text-red-500" />
        };
      case "warning":
        return {
          bg: "bg-gray-900",
          text: "text-gray-50",
          icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />
        };
      case "loading":
        return {
          bg: "bg-gray-900",
          text: "text-gray-50",
          icon: <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
        };
      default: // info
        return {
          bg: "bg-gray-900",
          text: "text-gray-50",
          icon: <Info className="h-4 w-4 text-blue-500" />
        };
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toastItem) => {
          const styles = getToastStyles(toastItem.type);

          return (
            <motion.div
              key={toastItem.id}
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-3 shadow-lg min-w-[200px] max-w-md",
                styles.bg,
                styles.text
              )}
            >
              {styles.icon}
              
              <div className="flex-1 text-xs font-medium">{toastItem.message}</div>
              
              {toastItem.type === "loading" && (
                <button
                  onClick={() => toast.dismiss(toastItem.id)}
                  className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                >
                  Cancel
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};