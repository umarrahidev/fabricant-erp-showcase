import { api } from "@/services/axiosInstance";
import type { Payment } from "@/types";

export const paymentsApi = {
  getPayments: async (params?: any): Promise<Payment[]> => {
    const response = await api.get("/payments", { params });
    return response.data.payments;
  },
  getPaymentsByOrderId: async (orderId: string | number): Promise<Payment[]> => {
    const response = await api.get(`/payments?order_id=${orderId}`);
    return response.data.payments;
  },
  getPaymentById: async (id: string | number): Promise<Payment> => {
    const response = await api.get(`/payments/${id}`);
    return response.data.payment;
  },
  createPayment: async (data: Partial<Payment>): Promise<Payment> => {
    const response = await api.post("/payments", data);
    return response.data;
  },
  updatePayment: async (id: string | number, data: Partial<Payment>): Promise<Payment> => {
    const response = await api.put(`/payments/${id}`, data);
    return response.data;
  },
  deletePayment: async (id: string | number) => {
    const response = await api.delete(`/payments/${id}`);
    return response.data;
  },
};
