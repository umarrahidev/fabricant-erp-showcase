// client\src\components\DeleteConfirmModal.tsx
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect } from "react";

interface DeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  loading?: boolean;
}

const overlay = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };
const modal = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const } },
  exit: { opacity: 0, scale: 0.95, y: 10, transition: { duration: 0.15 } },
};

export function DeleteConfirmModal({ open, onClose, onConfirm, title = "Are you sure?", message = "This action cannot be undone.", loading }: DeleteConfirmModalProps) {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop with full coverage */}
          <motion.div 
            variants={overlay} 
            initial="hidden" 
            animate="visible" 
            exit="exit" 
            onClick={onClose} 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />
          {/* Modal container */}
          <motion.div 
            variants={modal} 
            initial="hidden" 
            animate="visible" 
            exit="exit" 
            className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl z-[101]"
          >
            <button onClick={onClose} className="absolute right-4 top-4 rounded-lg p-1 text-muted-foreground hover:bg-muted transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
                <AlertTriangle className="h-6 w-6 text-red-500" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{message}</p>
              <div className="mt-6 flex w-full gap-3">
                <Button variant="outline" onClick={onClose} className="flex-1 rounded-xl">Cancel</Button>
                <Button variant="danger" onClick={onConfirm} disabled={loading} className="flex-1 rounded-xl">
                  {loading ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}