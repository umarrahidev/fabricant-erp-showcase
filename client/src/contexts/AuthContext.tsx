// client\src\contexts\AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { authApi } from "@/services/api/auth";
import type { User } from "@/types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, userData: any) => void;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  

  // 🟢 Normalize user data to ensure role is a consistent string
  const normalizeUser = (userData: any): User => {
    let roleName = "staff"; // default fallback
    if (userData?.role_id === 1) {
      roleName = "admin";
    } else if (userData?.role_id === 2) {
      roleName = "staff";
    } else if (typeof userData?.role === "string") {
      roleName = userData.role;
    } else if (userData?.role?.name) {
      roleName = userData.role.name;
    }
    
    return {
      id: userData?.id,
      shop_id: userData?.shop_id || userData?.shop?.id || null,
      role_id: userData?.role_id,
      name: userData?.name,
      email: userData?.email,
      role_name: roleName, 
      profile_picture: userData?.profile_picture,
      phone_number: userData?.phone_number,
      shop_name: userData?.shop_name,
    };
  };

  // 🟢 Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          const profileData = await authApi.me();
          const userData = profileData?.data?.user || profileData?.data || profileData?.user || profileData;

          if (userData) {
            setUser(normalizeUser(userData));
            setIsAuthenticated(true);
          }
        } catch (error) {
          console.error("Auth check failed", error);
          localStorage.removeItem("authToken");
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  // 🟢 Login function
  const login = (token: string, userData: any) => {
    localStorage.setItem("authToken", token);
    setUser(normalizeUser(userData));
    setIsAuthenticated(true);
  };

  // 🟢 Logout function
  const logout = () => {
    localStorage.removeItem("authToken");
    setUser(null);
    setIsAuthenticated(false);
  };

  // 🟢 Update User function
  const updateUser = (userData: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...userData } : null));
  };

  // 🟢 Return provider
  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, isLoading, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// 🟢 Use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
