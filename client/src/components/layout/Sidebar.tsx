import React, { useState, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../utils/cn";
import {
  LayoutDashboard,
  LogOut,
  Users,
  ShoppingCart,
  Box,
  Receipt,
  CreditCard,
  Store,
  UserCog,
  Tags,
  Ruler,
  Truck, // for Vendors
  PackageOpen, // for Inventory
  ShoppingBag, // for Purchases
  // Hammer, // for Materials
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import Tooltip from "../ui/tooltip";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

interface NavItem {
  name: string;
  href?: string;
  icon: React.ElementType;
}

interface SectionItem {
  title?: string;
  items: NavItem[];
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Memoize navigation items to prevent unnecessary re-renders
  const navigationSections = useMemo(() => {

    // ====== For admin ====== 
    const adminDashboardNav: NavItem[] = [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ];
    const adminSection: NavItem[] = [
      { name: "Shops", href: "/admin/shops", icon: Store },
      { name: "Manage Staff", href: "/admin/staffs", icon: UserCog },
    ];

    // ====== For staff ====== 
    const staffMainNavigation: NavItem[] = [
      { name: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
      { name: "Customers", href: "/staff/customers", icon: Users },
      { name: "Orders", href: "/staff/orders", icon: ShoppingCart },
      { name: "Point of Sale", href: "/staff/pos", icon: Store },
    ];

    const productsSection: NavItem[] = [
      { name: "Categories", href: "/staff/categories", icon: Tags },
      { name: "Sizes", href: "/staff/sizes", icon: Ruler },
      { name: "Items", href: "/staff/items", icon: Box },
    ];

    const supplyChainSection: NavItem[] = [
      { name: "Vendors", href: "/staff/vendors", icon: Truck },
      { name: "Purchase Orders", href: "/staff/purchases", icon: ShoppingBag },
      // { name: "Materials", href: "/staff/materials", icon: Hammer },
      { name: "Inventory", href: "/staff/inventory", icon: PackageOpen },
    ];

    const financeSection: NavItem[] = [
      { name: "Expenses", href: "/staff/expenses", icon: Receipt },
      { name: "Payments", href: "/staff/payments", icon: CreditCard },
    ];


    const sections: SectionItem[] = [];

    if (user?.role_name === "admin") {
      sections.push({ items: adminDashboardNav });
      sections.push({ title: "ADMINISTRATION", items: adminSection });
    } else {
      // Staff gets the full retail/shop management ecosystem
      sections.push({ items: staffMainNavigation });
      sections.push({ title: "ITEMS MANAGEMENT", items: productsSection });
      sections.push({ title: "SUPPLY CHAIN", items: supplyChainSection });
      sections.push({ title: "FINANCE", items: financeSection });
    }

    return sections;
  }, [user?.role_name]);

    
  const renderNavItem = (item: NavItem) => {
    const isActive = item.href &&
      (location.pathname === item.href || location.pathname.startsWith(item.href + "/"));

    return (
      <Link
        key={item.href || item.name}
        to={item.href || "#"}
        onClick={() => setIsOpen(false)}
        className={cn(
          "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group",
          isActive
            ? "bg-white/10 text-white shadow-lg shadow-[hsl(var(--primary)/0.2)]"
            : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
        )}
      >
        <item.icon
          className={cn(
            "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
            isActive
              ? "text-white"
              : "text-gray-400 group-hover:text-gray-200",
            isSidebarCollapsed && "mx-auto mr-0"
          )}
        />
        {!isSidebarCollapsed && <span>{item.name}</span>}
      </Link>
    );
  };

  // for rendering sections
  const renderSection = (section: SectionItem, sectionIndex: number) => {
    return (
      <div key={sectionIndex} className="space-y-2">
        {section.title && (
          <div className="px-3 pt-4">
            {!isSidebarCollapsed ? (
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {section.title}
              </h3>
            ) : (
              <div className="w-full h-px bg-gray-700/50"></div>
            )}
          </div>
        )}
        <div className="space-y-1">
          {section.items.map((item) => renderNavItem(item))}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-gray-900/80 transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-primary text-gray-100 border-r border-gray-700/50 shadow-xl transform transition-all duration-300 ease-in-out lg:relative lg:inset-0 flex flex-col",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0", // Keep visible on desktop when closed
          isSidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Logo Area */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-700/50">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-lg">W</span>
            </div>
            {!isSidebarCollapsed && (
              <span className="text-lg font-semibold text-white truncate">
                Steel System
              </span>
            )}
          </div>
          {/* Desktop Collapse Button - Also visible on mobile now */}
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="flex items-center justify-center w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 transition-colors flex-shrink-0"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Tooltip
              text={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isSidebarCollapsed ? (
                <ChevronRight className="h-4 w-4 text-white" />
              ) : (
                <ChevronLeft className="h-4 w-4 text-white" />
              )}
            </Tooltip>
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="sidebar-nav flex-1 px-3 py-2 overflow-y-auto">
          <div className="space-y-2">
            {navigationSections.map((section, idx) => renderSection(section, idx))}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-700/50 bg-gray-800/50">
          <button
            onClick={logout}
            className={cn(
              "flex w-full items-center px-3 py-2.5 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 group",
              isSidebarCollapsed && "justify-center"
            )}
          >
            <LogOut
              className={cn(
                "h-5 w-5 text-red-400/70 group-hover:text-red-300",
                !isSidebarCollapsed ? "mr-3" : "mx-auto mr-0"
              )}
            />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;