import { api } from "../axiosInstance";
import type { Order } from "../../types";

export const ordersApi = {
  getOrders: async (params?: any): Promise<Order[]> => {
    const response = await api.get("/orders", { params });
    return response.data.orders;
  },
  getOrderById: async (id: string | number): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data.order;
  },
  createOrder: async (data: Partial<Order>): Promise<Order> => {
    const response = await api.post("/orders", data);
    return response.data;
  },
  updateOrder: async (id: string | number, data: Partial<Order>): Promise<Order> => {
    const response = await api.put(`/orders/${id}`, data);
    return response.data;
  },
  deleteOrder: async (id: string | number) => {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },
  updateOrderStatus: async (id: string | number, status: string): Promise<Order> => {
    const response = await api.patch(`/orders/${id}/status`, { status });
    return response.data;
  },
};
