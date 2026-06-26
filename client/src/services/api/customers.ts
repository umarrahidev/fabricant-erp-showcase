import { api } from "../axiosInstance";
import type { Customer } from "../../types";

export const customersApi = {
  getCustomers: async (params?: any): Promise<Customer[]> => {
    const response = await api.get("/customers", { params });
    return response.data.customers;
  },
  getCustomerById: async (id: string | number): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);
    return response.data.customer;
  },
  createCustomer: async (data: Partial<Customer>): Promise<Customer> => {
    const response = await api.post("/customers", data);
    return response.data;
  },
  updateCustomer: async (id: string | number, data: Partial<Customer>): Promise<Customer> => {
    const response = await api.put(`/customers/${id}`, data);
    return response.data;
  },
  deleteCustomer: async (id: string | number) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },
};
