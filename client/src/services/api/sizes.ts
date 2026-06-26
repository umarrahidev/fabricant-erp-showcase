import { api } from "@/services/axiosInstance";
import type { Size } from "@/types";

export const sizesApi = {
  getSizes: async (): Promise<Size[]> => {
    const response = await api.get("/sizes");
    return response.data.sizes;
  },
  getSizeById: async (id: string | number): Promise<Size> => {
    const response = await api.get(`/sizes/${id}`);
    return response.data.size;
  },
  createSize: async (data: Partial<Size>): Promise<Size> => {
    const response = await api.post("/sizes", data);
    return response.data;
  },
  updateSize: async (id: string | number, data: Partial<Size>): Promise<Size> => {
    const response = await api.put(`/sizes/${id}`, data);
    return response.data;
  },
  deleteSize: async (id: string | number) => {
    const response = await api.delete(`/sizes/${id}`);
    return response.data;
  },
};
