import { api } from "../axiosInstance";
import type { Expense } from "@/types";

export const expensesApi = {
  // 🟢 Create Expense
  createExpense: async (data: Partial<Expense>): Promise<Expense> => {
    const response = await api.post("/expenses", data);
    return response.data;
  },

  // 🟢 Get all expenses
  getExpenses: async (params?: any): Promise<Expense[]> => {
    const response = await api.get("/expenses", { params });
    return response.data.expenses;
  },

  // 🟢 Get Expense By Id
  getExpenseById: async (id: string | number): Promise<Expense> => {
    const response = await api.get(`/expenses/${id}`);
    return response.data.expense;
  },

  // 🟢 Update Expense
  updateExpense: async (id: string | number, data: Partial<Expense>): Promise<Expense> => {
    const response = await api.put(`/expenses/${id}`, data);
    return response.data;
  },

  // 🟢 Delete Expense
  deleteExpense: async (id: string | number) => {
    const response = await api.delete(`/expenses/${id}`);
    return response.data;
  },
};
