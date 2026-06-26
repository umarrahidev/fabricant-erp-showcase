import { api } from "../axiosInstance";
import type { Category } from "../../types";

export const categoriesApi = {
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get("/categories");
    return response.data.categories;
  },
  getCategoryById: async (id: string | number): Promise<Category> => {
    const response = await api.get(`/categories/${id}`);
    return response.data.category;
  },
  createCategory: async (data: Partial<Category>): Promise<Category> => {
    const response = await api.post("/categories", data);
    return response.data;
  },
  updateCategory: async (id: string | number, data: Partial<Category>): Promise<Category> => {
    const response = await api.put(`/categories/${id}`, data);
    return response.data;
  },
  deleteCategory: async (id: string | number) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
  },
};
