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
  LogOut,
  User
} from "lucide-react";
import { useState } from "react";
import { ADMIN_NAV_ITEMS } from "@/constants/admin";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);
  const openSidebar = () => setSidebarOpen(true);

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
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-card via-card to-card/95 backdrop-blur-xl border-r border-border/50 shadow-2xl transform transition-all duration-300 ease-in-out lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Enhanced Sidebar Header with Logo */}
        <div className="flex items-center justify-between p-6 border-b border-border/50 bg-gradient-to-r from-primary/15 via-primary/10 to-transparent">
          <div className="flex items-center space-x-4">
            {/* Logo */}
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg border border-primary/30">
              <Image
                src="/Logo.png"
                alt="TixCiné"
                width={32}
                height={10}
                className="object-contain"
              />
            </div>
            
            {/* Admin Text */}
            <div>
              <h1 className="text-xl font-bold text-foreground">
                TixCiné <span className="text-primary font-extrabold">Admin</span>
              </h1>
              <p className="text-sm text-muted-foreground font-medium">Management Portal</p>
            </div>
          </div>
          <button
            onClick={closeSidebar}
            className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden",
                  isActive
                    ? "bg-gradient-to-r from-primary/20 via-primary/10 to-transparent text-primary shadow-lg border border-primary/20"
                    : "text-muted-foreground hover:bg-gradient-to-r hover:from-muted/50 hover:to-muted/20 hover:text-foreground hover:shadow-md"
                )}
                onClick={closeSidebar}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-secondary rounded-r-full" />
                )}
                
                <div className={cn(
                  "p-2 rounded-lg mr-3 transition-all duration-200",
                  isActive 
                    ? "bg-primary/20 text-primary shadow-md" 
                    : "bg-muted/50 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{item.title}</div>
                  <div className="text-xs opacity-75 truncate">{item.description}</div>
                </div>
                
                <ChevronRight className={cn(
                  "w-4 h-4 transition-all duration-200",
                  isActive ? "opacity-100 text-primary" : "opacity-0 group-hover:opacity-50"
                )} />
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        {/* <div className="p-4 border-t border-border/50 bg-gradient-to-r from-muted/20 to-transparent">
          <div className="flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-muted/30 to-muted/10 border border-border/30">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Admin User</p>
              <p className="text-xs text-muted-foreground truncate">administrator</p>
            </div>
            <button 
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-200"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div> */}
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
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
                  {ADMIN_NAV_ITEMS.find(item => item.href === pathname)?.title || 'Dashboard'}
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
              <div className="hidden md:block text-sm">
                <span className="text-muted-foreground">Welcome back, </span>
                <span className="text-foreground font-semibold">Admin</span>
              </div>
              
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
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
} 