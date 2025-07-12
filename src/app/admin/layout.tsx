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
} from "lucide-react";
import { useState, useEffect } from "react";
import { ADMIN_NAV_ITEMS } from "@/constants/admin";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { AdminProvider, useAdminContext } from "@/contexts/AdminContext";
import { PermissionGuard } from "@/components/admin/PermissionGuard";

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile sidebar
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false); // Desktop sidebar collapse
  const { user, hasPermission, logout } = useAdminContext();

  const closeSidebar = () => setSidebarOpen(false);
  const openSidebar = () => setSidebarOpen(true);
  const toggleSidebarCollapse = () => setSidebarCollapsed(!sidebarCollapsed);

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
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-in fade-in-0 duration-300"
          onClick={closeSidebar}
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
        {/* Enhanced Sidebar Header with Logo */}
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
                  TixCiné{" "}
                  <span className="text-primary font-extrabold">Admin</span>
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
              onClick={toggleSidebarCollapse}
              className="hidden lg:flex p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>

            {/* Mobile close button */}
            <button
              onClick={closeSidebar}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden",
                  sidebarCollapsed
                    ? "lg:justify-center lg:px-3 lg:py-3"
                    : "px-4 py-3",
                  isActive
                    ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-primary shadow-lg border border-primary/20"
                    : "text-muted-foreground hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/20 hover:text-foreground hover:shadow-md"
                )}
                onClick={closeSidebar}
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
          })}
        </nav>
      </div>

      {/* Main content */}
      <div
        className={cn(
          "transition-all duration-300",
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        )}
      >
        {/* Enhanced Top bar */}
        <div className="sticky top-0 z-30 bg-gradient-to-r from-card/95 via-card/90 to-card/95 backdrop-blur-xl shadow-lg border-b border-border/50">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={openSidebar}
                className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 hover:scale-105"
                aria-label="Open sidebar"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Breadcrumb */}
              <div className="hidden sm:flex items-center space-x-2 text-sm">
                <span className="text-muted-foreground">Admin</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
                <span className="text-foreground font-medium">
                  {filteredNavItems.find((item) => item.href === pathname)
                    ?.title || "Dashboard"}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Notifications */}
              <button
                className="relative p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200 hover:scale-105"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              </button>

              {/* Welcome message */}
              {/* <div className="hidden md:block text-sm">
                <span className="text-muted-foreground">Welcome back, </span>
                <span className="text-foreground font-semibold">
                  {user?.role === 'admin' ? 'Admin' : 'Staff'}
                </span>
              </div> */}

              {/* Logout button */}
              <button
                onClick={logout}
                className="p-2 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all duration-200 hover:scale-105"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>

              {/* Back to site */}
              <Link
                href="/"
                className="px-4 py-2 text-sm font-medium text-primary hover:text-primary/80 bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 rounded-xl border border-primary/20 hover:border-primary/30 transition-all duration-200 hover:scale-105 hover:shadow-lg"
              >
                Back to Site
              </Link>
            </div>
          </div>
        </div>

        {/* Page content with enhanced styling */}
        <div className="p-2 sm:p-4 lg:p-6">
          <div className="mx-auto w-full">
            <ReactQueryProvider>
              <PermissionGuard>{children}</PermissionGuard>
              {/* React Query DevTools - Only in development */}
              <ReactQueryDevtools
                initialIsOpen={false}
                position="bottom"
                buttonPosition="bottom-right"
              />
            </ReactQueryProvider>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminProvider>
  );
}
