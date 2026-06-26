// client/src/services/api/dashboard.ts
import { api } from "../axiosInstance";

export const dashboardApi = {
  // ✅ Get Dashboard Summary (Admin & Staff)
  getDashboardSummary: async () => {
    // backend mapped to /dashboard/summary
    const response = await api.get("/dashboard/summary");
    return response.data;
  },
  
  // ✅ Get Monthly Analytics
  getMonthlyAnalytics: async (year?: string | number) => {
    const response = await api.get("/dashboard/charts", { params: { year } });
    return response.data;
  },

  // ✅ Get Recent Activity
  getRecentActivity: async () => {
    const response = await api.get("/dashboard/activity");
    return response.data;
  },

  // ✅ Get Expense Breakdown
  getExpenseBreakdown: async () => {
    const response = await api.get("/dashboard/expenses");
    return response.data;
  },

  // ✅ Get Top Items
  getTopItems: async () => {
    const response = await api.get("/dashboard/top-items");
    return response.data;
  }
};
