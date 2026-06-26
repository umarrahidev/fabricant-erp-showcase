import { api } from "@/services/axiosInstance";
import type { User } from "@/types";

export const usersApi = {
  getUsers: async (params?: any): Promise<User[]> => {
    const response = await api.get("/users/staff", { params });
    return response.data.staff;
  },
  getUserById: async (id: string | number): Promise<User> => {
    const response = await api.get(`/users/staff/${id}`);
    return response.data.staff;
  },
  createUser: async (data: Partial<User>): Promise<User> => {
    const response = await api.post("/users/staff", data);
    return response.data;
  },
  updateUser: async (id: string | number, data: Partial<User>): Promise<User> => {
    const response = await api.put(`/users/staff/${id}`, data);
    return response.data;
  },
  deleteUser: async (id: string | number) => {
    const response = await api.delete(`/users/staff/${id}`);
    return response.data;
  },
};
