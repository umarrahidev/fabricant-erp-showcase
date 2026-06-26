// client\src\services\axiosInstance.ts
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_BASE_URL;
console.log("API_BASE_URL >>> ", API_BASE_URL);

// ✅ JSON API instance (used for sending/receiving JSON data)
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Form API instance (used for file uploads: FormData like voice, document, image)
const apiForm = axios.create({
  baseURL: API_BASE_URL,
  // No need to set Content-Type here — browser will set it automatically for FormData
});

// ✅ Attach JWT token to every request for authentication
const attachToken = (config: any) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

// ✅ Attach token for both instances
api.interceptors.request.use((config) => attachToken(config));
apiForm.interceptors.request.use((config) => attachToken(config));

// ✅ Handle global errors like account deactivation
const handleResponseError = (error: any) => {
  const errorMessage = error.response?.data?.message || error.response?.data?.error || "";
  if (
    error.response?.status === 403 &&
    errorMessage.toLowerCase().includes("deactivated")
  ) {
    localStorage.removeItem("authToken");
    window.location.href = "/login?error=deactivated";
  }
  return Promise.reject(error);
};

api.interceptors.response.use((res) => res, handleResponseError);
apiForm.interceptors.response.use((res) => res, handleResponseError);

export { api, apiForm };
