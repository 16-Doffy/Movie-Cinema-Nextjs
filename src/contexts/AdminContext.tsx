"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Cookies from "js-cookie";
import { getRoleFromToken } from "@/lib/getRoleFromToken";
import { useAuth } from "react-oidc-context";

// Role constants - Must match backend Role enum
export const ROLES = {
  USER: 1,
  EMPLOYEE: 2,
  STAFF: 2, // Same as employee
  ADMIN: 3,
} as const;

// Permission types
export type UserRole = 'admin' | 'employee' | 'staff' | 'user' | null;

export interface AdminUser {
  username?: string;
  account_id?: string;
  role_id: number;
  role: UserRole;
}

export interface AdminContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasPermission: (requiredRole: UserRole) => boolean;
  canAccessAnalytics: boolean;
  canAccessDashboard: boolean;
  logout: () => void;
  checkAuth: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function useAdminContext() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdminContext must be used within an AdminProvider');
  }
  return context;
}

// Helper function to convert role_id to role string
function getRoleFromRoleId(role_id: number): UserRole {
  switch (role_id) {
    case ROLES.USER:
      return 'user';
    case ROLES.EMPLOYEE:
      return 'employee';
    case ROLES.ADMIN:
      return 'admin';
    default:
      return null;
  }
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const auth = useAuth();

  const checkAuth = () => {
    setIsLoading(true);
    
    try {
      // Check if user is authenticated via Cognito
      if (!auth.isAuthenticated || !auth.user) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const accessToken = Cookies.get("accessToken");
      
      if (!accessToken) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const role_id = getRoleFromToken();
      
      if (!role_id) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const role = getRoleFromRoleId(role_id);
      
      // Only allow admin and employee roles to access admin panel
      if (role_id === ROLES.ADMIN || role_id === ROLES.EMPLOYEE) {
        setUser({
          role_id,
          role,
          username: auth.user.profile?.name || undefined,
          account_id: auth.user.profile?.sub || undefined,
        });
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error("Authentication check failed:", error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (requiredRole: UserRole): boolean => {
    if (!user || !user.role) return false;
    
    // Admin has access to everything
    if (user.role === 'admin') return true;
    
    // Employee/staff can access employee-level permissions
    if (user.role === 'employee' && (requiredRole === 'employee' || requiredRole === 'staff')) {
      return true;
    }
    
    return false;
  };

  const canAccessAnalytics = user?.role === 'admin';
  const canAccessDashboard = user?.role === 'admin';

  const logout = async () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    setUser(null);
    setIsAuthenticated(false);
    
    // Use Cognito logout
    const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
    const logoutUri = "http://localhost:3000";
    const cognitoDomain = "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";
    
    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;
  };

  useEffect(() => {
    // Wait for Cognito auth to be ready
    if (!auth.isLoading) {
      checkAuth();
    }
  }, [auth.isLoading, auth.isAuthenticated, auth.user]);

  useEffect(() => {
    // Check auth on cookie changes
    const interval = setInterval(() => {
      if (!auth.isLoading) {
        checkAuth();
      }
    }, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, [auth.isLoading]);

  const value: AdminContextType = {
    user,
    isAuthenticated,
    isLoading,
    hasPermission,
    canAccessAnalytics,
    canAccessDashboard,
    logout,
    checkAuth,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
} 