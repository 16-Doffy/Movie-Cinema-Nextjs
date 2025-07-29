"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  Menu,
  X,
  ChevronRight,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Home,
  QrCode,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { ADMIN_NAV_ITEMS } from "@/constants/admin";
import ReactQueryProvider from "@/app/providers/ReactQueryProvider";
// import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { AdminProvider, useAdminContext } from "@/contexts/AdminContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";
import { QRScanner } from "@/components/admin/QRScanner";

// Sidebar Header Component
function SidebarHeader({
  sidebarCollapsed,
  onToggleSidebarCollapse,
  onCloseSidebar,
}: {
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  onCloseSidebar: () => void;
}) {
  return (
    <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-r from-primary/15 via-primary/10 to-transparent">
      <div
        className={cn(
          "flex items-center transition-all duration-300",
          sidebarCollapsed ? "lg:justify-center lg:space-x-0" : "space-x-4"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg border border-primary/30">
          <Image
            src="/Logo.png"
            alt="TixCiné"
            width={32}
            height={32}
            className="object-contain"
            style={{ width: "auto", height: "auto" }}
          />
        </div>

        {/* Admin Text */}
        {!sidebarCollapsed && (
          <div className="lg:block">
            <h1 className="text-xl font-bold text-foreground">
              TixCiné <span className="text-primary font-extrabold">Admin</span>
            </h1>
            <p className="text-sm text-muted-foreground font-medium">
              Management Portal
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {/* Desktop collapse toggle */}
        <button
          onClick={onToggleSidebarCollapse}
          className="hidden lg:flex p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-5 h-5" />
          ) : (
            <PanelLeftClose className="w-5 h-5" />
          )}
        </button>

        {/* Mobile close button */}
        <button
          onClick={onCloseSidebar}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// Navigation Item Component
function NavigationItem({
  item,
  isActive,
  sidebarCollapsed,
  onCloseSidebar,
}: {
  item: any;
  isActive: boolean;
  sidebarCollapsed: boolean;
  onCloseSidebar: () => void;
}) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        "group flex items-center text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden",
        sidebarCollapsed ? "lg:justify-center lg:px-3 lg:py-3" : "px-4 py-3",
        isActive
          ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-primary shadow-lg border border-primary/20"
          : "text-muted-foreground hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/20 hover:text-foreground hover:shadow-md"
      )}
      onClick={onCloseSidebar}
      title={sidebarCollapsed ? item.title : undefined}
    >
      {/* Active indicator */}
      {isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary rounded-r-full" />
      )}

      <div
        className={cn(
          "p-2 rounded-lg transition-all duration-200",
          sidebarCollapsed ? "lg:mr-0" : "mr-3",
          isActive
            ? "bg-primary/20 text-primary shadow-md"
            : "bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
        )}
      >
        <Icon className="w-5 h-5" />
      </div>

      {!sidebarCollapsed && (
        <>
          <div className="flex-1 min-w-0 lg:block">
            <div className="font-semibold truncate">{item.title}</div>
            <div className="text-xs opacity-75 truncate">
              {item.description}
            </div>
          </div>

          <ChevronRight
            className={cn(
              "w-4 h-4 transition-all duration-200 lg:block",
              isActive
                ? "opacity-100 text-primary"
                : "opacity-0 group-hover:opacity-50"
            )}
          />
        </>
      )}
    </Link>
  );
}

// Sidebar Navigation Component
function SidebarNavigation({
  filteredNavItems,
  pathname,
  sidebarCollapsed,
  onCloseSidebar,
}: {
  filteredNavItems: any[];
  pathname: string;
  sidebarCollapsed: boolean;
  onCloseSidebar: () => void;
}) {
  // Group nav items
  const managementItems = filteredNavItems.filter((item: any) =>
    [
      "/admin/employee-booking",
      "/admin/ticketmanagement",
      "/admin/orders",
      "/admin/movies",
      "/admin/schedules",
      "/admin/cinema-rooms",
      "/admin/products",
      "/admin/promotions",
    ].includes(item.href)
  );
  const adminToolsItems = filteredNavItems.filter((item: any) =>
    ["/admin", "/admin/analytics", "/admin/user-management"].includes(item.href)
  );

  // Collapsible state
  const [openManagement, setOpenManagement] = useState(true);
  const [openAdminTools, setOpenAdminTools] = useState(true);

  if (sidebarCollapsed) {
    // Collapsed: show only icons, no groups/headers
    return (
      <nav className="flex flex-col items-center py-4 space-y-2 overflow-y-auto max-h-[calc(100vh-80px)] scrollbar-thin scrollbar-thumb-muted/30 scrollbar-track-transparent">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <NavigationItem
              key={item.href}
              item={item}
              isActive={isActive}
              sidebarCollapsed={true}
              onCloseSidebar={onCloseSidebar}
            />
          );
        })}
      </nav>
    );
  }

  // Expanded: show grouped/collapsible sections
  return (
    <nav className="flex-1 px-4 py-6 space-y-4 overflow-y-auto max-h-[calc(100vh-80px)] scrollbar-thin scrollbar-thumb-muted/30 scrollbar-track-transparent">
      {/* Management Section */}
      {managementItems.length > 0 && (
        <div>
          <button
            className="flex items-center w-full text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 focus:outline-none"
            onClick={() => setOpenManagement((v) => !v)}
            aria-expanded={openManagement}
          >
            <span className="flex-1 text-left">Management</span>
            <ChevronRight
              className={cn(
                "w-4 h-4 transition-transform",
                openManagement ? "rotate-90" : "rotate-0"
              )}
            />
          </button>
          {openManagement && (
            <div className="space-y-2">
              {managementItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <NavigationItem
                    key={item.href}
                    item={item}
                    isActive={isActive}
                    sidebarCollapsed={sidebarCollapsed}
                    onCloseSidebar={onCloseSidebar}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
      {/* Admin Tools Section */}
      {adminToolsItems.length > 0 && (
        <div>
          <button
            className="flex items-center w-full text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 focus:outline-none"
            onClick={() => setOpenAdminTools((v) => !v)}
            aria-expanded={openAdminTools}
          >
            <span className="flex-1 text-left">Admin Tools</span>
            <ChevronRight
              className={cn(
                "w-4 h-4 transition-transform",
                openAdminTools ? "rotate-90" : "rotate-0"
              )}
            />
          </button>
          {openAdminTools && (
            <div className="space-y-2">
              {adminToolsItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <NavigationItem
                    key={item.href}
                    item={item}
                    isActive={isActive}
                    sidebarCollapsed={sidebarCollapsed}
                    onCloseSidebar={onCloseSidebar}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

// Top Navigation Component
function TopNavigation({
  sidebarCollapsed,
  onOpenSidebar,
  user,
  logout,
}: {
  sidebarCollapsed: boolean;
  onOpenSidebar: () => void;
  user: any;
  logout: () => void;
}) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
  };

  const handleQRScanSuccess = (result: any) => {
    console.log("QR Scan successful:", result);
    // You can add additional success handling here
    // For example, show a toast notification or refresh data
  };

  return (
    <>
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="flex items-center justify-between px-4 py-3 lg:px-6">
          {/* Mobile menu button */}
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Desktop spacer */}
          <div className="hidden lg:block w-20" />

          {/* Right side */}
          <div className="flex items-center space-x-3">
            {/* QR Scanner button */}
            <button
              onClick={() => setShowQRScanner(true)}
              className="p-2 rounded-lg text-muted-foreground hover:text-green-600 hover:bg-green-50 transition-all duration-200 border border-transparent hover:border-green-200"
              aria-label="Scan QR Code"
              title="Scan QR Code"
            >
              <QrCode className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* User menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-foreground">
                  {user?.username || "Admin"}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user?.role || "admin"}
                </p>
              </div>

              {/* Homepage button */}
              <button
                onClick={() => (window.location.href = "/")}
                className="p-2 rounded-lg text-muted-foreground hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 border border-transparent hover:border-blue-200"
                aria-label="Go to Homepage"
                title="Go to Homepage"
              >
                <Home className="w-5 h-5" />
              </button>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-all duration-200 border border-transparent hover:border-red-200"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* QR Scanner Modal */}
      {showQRScanner && (
        <QRScanner
          onClose={() => setShowQRScanner(false)}
          onScanSuccess={handleQRScanSuccess}
        />
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center mb-4">
                <LogOut className="w-8 h-8 text-white" />
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Logout Confirmation
              </h3>

              <p className="text-gray-600 mb-6">
                Are you sure you want to logout from the admin panel?
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmLogout}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Sidebar Component
function Sidebar({
  sidebarOpen,
  sidebarCollapsed,
  onCloseSidebar,
  onToggleSidebarCollapse,
  filteredNavItems,
  pathname,
}: {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  onCloseSidebar: () => void;
  onToggleSidebarCollapse: () => void;
  filteredNavItems: any[];
  pathname: string;
}) {
  return (
    <>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in-0 duration-300"
          onClick={onCloseSidebar}
        />
      )}

      {/* Enhanced Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-gradient-to-b from-card via-card to-card/95 backdrop-blur-xl border-r border-border/50 shadow-2xl transform transition-all duration-300 ease-in-out lg:translate-x-0",
          // Mobile behavior
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          // Desktop width based on collapse state
          sidebarCollapsed ? "lg:w-20" : "w-72"
        )}
      >
        <SidebarHeader
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebarCollapse={onToggleSidebarCollapse}
          onCloseSidebar={onCloseSidebar}
        />

        <SidebarNavigation
          filteredNavItems={filteredNavItems}
          pathname={pathname}
          sidebarCollapsed={sidebarCollapsed}
          onCloseSidebar={onCloseSidebar}
        />
      </div>
    </>
  );
}

// Main Layout Content Component
function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, hasPermission, logout } = useAdminContext();

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const openSidebar = useCallback(() => setSidebarOpen(true), []);
  const toggleSidebarCollapse = useCallback(
    () => setSidebarCollapsed(!sidebarCollapsed),
    [sidebarCollapsed]
  );

  // Load sidebar collapse state from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("admin-sidebar-collapsed");
    if (saved) {
      setSidebarCollapsed(JSON.parse(saved));
    }
  }, []);

  // Save sidebar collapse state to localStorage
  useEffect(() => {
    localStorage.setItem(
      "admin-sidebar-collapsed",
      JSON.stringify(sidebarCollapsed)
    );
  }, [sidebarCollapsed]);

  // Filter navigation items based on user permissions
  const filteredNavItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (!item.requiredRole) return true;
    return hasPermission(item.requiredRole);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Sidebar
        sidebarOpen={sidebarOpen}
        sidebarCollapsed={sidebarCollapsed}
        onCloseSidebar={closeSidebar}
        onToggleSidebarCollapse={toggleSidebarCollapse}
        filteredNavItems={filteredNavItems}
        pathname={pathname}
      />

      {/* Main content */}
      <div
        className={cn(
          "transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
        )}
      >
        <TopNavigation
          sidebarCollapsed={sidebarCollapsed}
          onOpenSidebar={openSidebar}
          user={user}
          logout={logout}
        />

        <main className="p-2 lg:p-4">
          <PermissionGuard>{children}</PermissionGuard>
        </main>
      </div>
    </div>
  );
}

// Main Layout Component
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <ReactQueryProvider>
        <AdminLayoutContent>{children}</AdminLayoutContent>
        {/* <ReactQueryDevtools initialIsOpen={false} /> */}
      </ReactQueryProvider>
    </AdminProvider>
  );
}
