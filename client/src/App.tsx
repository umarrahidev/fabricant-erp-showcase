import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { Toaster } from "./components/ui/toaster";
import AppLayout from "./components/layout/AppLayout";

// Pages
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Profile from "./pages/Profile";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import Shops from "./pages/admin/shops/Shops";
import ShopForm from "./pages/admin/shops/ShopForm";
import Staffs from "./pages/admin/staff/Staffs";
import StaffForm from "./pages/admin/staff/StaffForm";

// Staff Pages
import StaffDashboard from "./pages/staff/Dashboard";
import Categories from "./pages/staff/categories/Categories";
import Sizes from "./pages/staff/sizes/Sizes";
import Items from "./pages/staff/items/Items";
import ItemForm from "./pages/staff/items/ItemForm";
import Customers from "./pages/staff/customers/Customers";
import CustomerForm from "./pages/staff/customers/CustomerForm";
import Expenses from "./pages/staff/expenses/Expenses";
import ExpenseForm from "./pages/staff/expenses/ExpenseForm";
import Orders from "./pages/staff/orders/Orders";
import OrderForm from "./pages/staff/orders/OrderForm";
import Payments from "./pages/staff/payments/Payments";
import PaymentForm from "./pages/staff/payments/PaymentForm";
import Materials from "./pages/staff/materials/Materials";
import Vendors from "./pages/staff/vendors/Vendors";
import VendorForm from "./pages/staff/vendors/VendorForm";
import InventoryPage from "./pages/staff/inventory/Inventory";
import PurchaseOrders from "./pages/staff/purchases/PurchaseOrders";
import PurchaseOrderForm from "./pages/staff/purchases/PurchaseOrderForm";
import POS from "./pages/staff/POS";

// ================= ROLE GUARD =================
const RoleGuard = ({ allowedRoles }: { allowedRoles: string[] }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const isAllowed = allowedRoles.includes(user.role_name || "");

  if (!isAllowed) {
    return (
      <Navigate
        to={
          user.role_name === "admin"
            ? "/admin/dashboard"
            : "/staff/dashboard"
        }
        replace
      />
    );
  }

  return <Outlet />;
};

// ================= ROOT REDIRECT =================
const RootRedirect = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={
        user.role_name === "admin"
          ? "/admin/dashboard"
          : "/staff/dashboard"
      }
      replace
    />
  );
};

// ================= ROUTE CONFIG =================
const adminRoutes = [
  { path: "dashboard", element: <AdminDashboard /> },
  { path: "shops", element: <Shops /> },
  { path: "shops/new", element: <ShopForm /> },
  { path: "shops/:id/edit", element: <ShopForm /> },
  { path: "staffs", element: <Staffs /> },
  { path: "staffs/new", element: <StaffForm /> },
  { path: "staffs/:id/edit", element: <StaffForm /> },
];

const staffRoutes = [
  { path: "dashboard", element: <StaffDashboard /> },
  { path: "categories", element: <Categories /> },
  { path: "sizes", element: <Sizes /> },
  { path: "items", element: <Items /> },
  { path: "items/new", element: <ItemForm /> },
  { path: "items/:id/edit", element: <ItemForm /> },
  { path: "customers", element: <Customers /> },
  { path: "customers/new", element: <CustomerForm /> },
  { path: "customers/:id/edit", element: <CustomerForm /> },
  { path: "expenses", element: <Expenses /> },
  { path: "expenses/new", element: <ExpenseForm /> },
  { path: "expenses/:id/edit", element: <ExpenseForm /> },
  { path: "orders", element: <Orders /> },
  { path: "orders/new", element: <OrderForm /> },
  { path: "orders/:id/edit", element: <OrderForm /> },
  { path: "pos", element: <POS /> },
  { path: "payments", element: <Payments /> },
  { path: "payments/new", element: <PaymentForm /> },
  { path: "payments/:id/edit", element: <PaymentForm /> },
  { path: "materials", element: <Materials /> },
  { path: "vendors", element: <Vendors /> },
  { path: "vendors/new", element: <VendorForm /> },
  { path: "vendors/:id/edit", element: <VendorForm /> },
  { path: "inventory", element: <InventoryPage /> },
  { path: "purchases", element: <PurchaseOrders /> },
  { path: "purchases/new", element: <PurchaseOrderForm /> },
  { path: "purchases/:id/edit", element: <PurchaseOrderForm /> },
];

// ================= APP =================
const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected */}
          <Route element={<AppLayout />}>
            <Route index element={<RootRedirect />} />
            <Route path="/profile" element={<Profile />} />

            {/* Admin */}
            <Route element={<RoleGuard allowedRoles={["admin"]} />}>
              {adminRoutes.map((route) => (
                <Route
                  key={route.path}
                  path={`/admin/${route.path}`}
                  element={route.element}
                />
              ))}
            </Route>

            {/* Staff */}
            <Route element={<RoleGuard allowedRoles={["staff"]} />}>
              {staffRoutes.map((route) => (
                <Route
                  key={route.path}
                  path={`/staff/${route.path}`}
                  element={route.element}
                />
              ))}
            </Route>
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
      <Toaster />
    </AuthProvider>
  );
};

export default App;
