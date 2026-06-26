import { api } from "../axiosInstance";

export const authApi = {
  // ✅ Register
  register: async (data: any) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  // ✅ Login
  login: async (data: any) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  // ✅ Get Current User Profile
  me: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // ✅ Forgot password
  forgotPassword: async (data: any) => {
    const response = await api.post("/auth/forgot-password", data);
    return response.data;
  },

  // ✅ Reset password
  resetPassword: async (code: string, newPassword: string) => {
    const response = await api.post("/auth/reset-password", {code, newPassword });
    return response.data;
  },

  // ✅ Verify OTP
  // verifyOTP: async (email: string, code: string) => {
  //   const response = await api.post("/auth/verify-otp", { email, code });
  //   return response.data;
  // },
};
