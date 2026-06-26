import { api } from "@/services/axiosInstance";
import type { Inventory } from "@/types";

export const inventoryApi = {
  getInventory: async (): Promise<Inventory[]> => {
    const response = await api.get<{ success: boolean; inventory: Inventory[] }>("/inventory");
    return response.data.inventory;
  },

  getInventoryByProduct: async (itemId: number): Promise<Inventory> => {
    const response = await api.get<{ success: boolean; inventory: Inventory }>(`/inventory/item/${itemId}`);
    return response.data.inventory;
  },

  // Typically we don't directly create/update inventory unless it's a manual adjustment.
  // Purchases and Sales automatically update inventory.
};
