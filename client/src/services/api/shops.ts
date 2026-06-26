import { api } from "../axiosInstance";
import type { Shop } from "../../types";

export const shopsApi = {
  getShops: async (params?: any): Promise<Shop[]> => {
    const response = await api.get("/shops", { params });
    return response.data.shops;
  },
  getShopById: async (id: string | number): Promise<Shop> => {
    const response = await api.get(`/shops/${id}`);
    return response.data.shop;
  },
  createShop: async (data: Partial<Shop>): Promise<Shop> => {
    const response = await api.post("/shops", data);
    return response.data;
  },
  updateShop: async (id: string | number, data: Partial<Shop>): Promise<Shop> => {
    const response = await api.put(`/shops/${id}`, data);
    return response.data;
  },
  deleteShop: async (id: string | number) => {
    const response = await api.delete(`/shops/${id}`);
    return response.data;
  },
};
