import { api } from "../axiosInstance";
import type { Item } from "../../types";

export const itemsApi = {
  getItems: async (params?: any): Promise<Item[]> => {
    const response = await api.get("/items", { params });
    return response.data.items;
  },
  getItemById: async (id: string | number): Promise<Item> => {
    const response = await api.get(`/items/${id}`);
    return response.data.item;
  },
  createItem: async (data: Partial<Item>): Promise<Item> => {
    const response = await api.post("/items", data);
    return response.data;
  },
  updateItem: async (id: string | number, data: Partial<Item>): Promise<Item> => {
    const response = await api.put(`/items/${id}`, data);
    return response.data;
  },
  deleteItem: async (id: string | number) => {
    const response = await api.delete(`/items/${id}`);
    return response.data;
  },
};
