import { api } from "@/services/axiosInstance";
import type { PurchaseOrder } from "@/types";

export const purchasesApi = {
  getPurchases: async (): Promise<PurchaseOrder[]> => {
    const response = await api.get<{ success: boolean; purchases: PurchaseOrder[] }>("/purchase-orders");
    return response.data.purchases;
  },

  getPurchase: async (id: number): Promise<PurchaseOrder> => {
    const response = await api.get<{ success: boolean; purchase: PurchaseOrder }>(`/purchase-orders/${id}`);
    return response.data.purchase;
  },

  createPurchase: async (purchase: Partial<PurchaseOrder>) => {
    const { data } = await api.post<{ success: boolean; purchase: PurchaseOrder }>("/purchase-orders", purchase);
    return data.purchase;
  },

};
