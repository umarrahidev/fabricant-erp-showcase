import { useState, useEffect } from "react";

export type ToastType = "success" | "error" | "info" | "loading" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
  promise?: Promise<any>;
}

// Global state mechanism to communicate with Toaster component
let listeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

const notifyListeners = () => {
  listeners.forEach((listener) => listener(toasts));
};

// Base toast function
export const toast = (message: string, type: ToastType = "info", duration: number = 3000) => {
  const id = Math.random().toString(36).substr(2, 9);
  const newToast: Toast = { id, message, type, duration };
  
  toasts = [...toasts, newToast];
  notifyListeners();

  if (type !== "loading") {
    setTimeout(() => {
      toasts = toasts.filter((t) => t.id !== id);
      notifyListeners();
    }, duration);
  }

  return id;
};

// Promise-based toast
toast.promise = async <T,>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string;
    error: string;
  },
  durations?: {
    success?: number;
    error?: number;
  }
): Promise<T> => {
  const loadingId = toast(messages.loading, "loading", 0); // 0 means never auto-dismiss

  try {
    const result = await promise;
    
    // Remove loading toast
    toasts = toasts.filter((t) => t.id !== loadingId);
    notifyListeners();
    
    // Show success toast
    toast(messages.success, "success", durations?.success || 3000);
    
    return result;
  } catch (error) {
    // Remove loading toast
    toasts = toasts.filter((t) => t.id !== loadingId);
    notifyListeners();
    
    // Show error toast
    toast(messages.error, "error", durations?.error || 3000);
    
    throw error;
  }
};

// Convenience methods
toast.success = (message: string, duration?: number) => toast(message, "success", duration);
toast.error = (message: string, duration?: number) => toast(message, "error", duration);
toast.info = (message: string, duration?: number) => toast(message, "info", duration);
toast.warning = (message: string, duration?: number) => toast(message, "warning", duration);
toast.loading = (message: string) => toast(message, "loading", 0);

// Dismiss specific toast
toast.dismiss = (id: string) => {
  toasts = toasts.filter((t) => t.id !== id);
  notifyListeners();
};

// Dismiss all toasts
toast.dismissAll = () => {
  toasts = [];
  notifyListeners();
};

// Update an existing toast
toast.update = (id: string, message: string, type?: ToastType) => {
  toasts = toasts.map((t) => 
    t.id === id ? { ...t, message, ...(type && { type }) } : t
  );
  notifyListeners();
};

export const useToast = () => {
  const [toastList, setToastList] = useState<Toast[]>([]);

  useEffect(() => {
    const listener = (newToasts: Toast[]) => {
      setToastList(newToasts);
    };
    listeners.push(listener);
    
    // Cleanup
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return { toasts: toastList, toast };
};