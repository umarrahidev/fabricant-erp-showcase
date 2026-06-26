import { api } from "@/services/axiosInstance";
import type { Vendor } from "@/types";

export const vendorsApi = {
  getVendors: async (): Promise<Vendor[]> => {
    const response = await api.get<{ success: boolean; vendors: Vendor[] }>("/vendors");
    return response.data.vendors;
  },

  getVendor: async (id: number): Promise<Vendor> => {
    const response = await api.get<{ success: boolean; vendor: Vendor }>(`/vendors/${id}`);
    return response.data.vendor;
  },

  createVendor: async (vendor: Partial<Vendor>) => {
    const response = await api.post<{ success: boolean; vendor: Vendor }>("/vendors", vendor);
    return response.data.vendor;
  },

  updateVendor: async (id: number, vendor: Partial<Vendor>) => {
    const response = await api.put<{ success: boolean; vendor: Vendor }>(`/vendors/${id}`, vendor);
    return response.data.vendor;
  },

  deleteVendor: async (id: number) => {
    const response = await api.delete<{ success: boolean }>(`/vendors/${id}`);
    return response.data;
  },
};
