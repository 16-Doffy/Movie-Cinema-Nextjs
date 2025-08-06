"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import Cookies from "js-cookie";
import { getRoleFromToken } from "@/lib/getRoleFromToken";
import { useAuth } from "react-oidc-context";
import { authApi } from "@/api";

declare global {
  interface Window {
    logoutUser: () => Promise<void>;
  }
}

export const ROLES = {
  USER: 1,
  EMPLOYEE: 2,
  STAFF: 2,
  ADMIN: 3,
} as const;

export type UserRole = "admin" | "employee" | "staff" | "user" | null;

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
  canAccessDashboard: boolean;
  logout: () => void;
  checkAuth: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function useAdminContext() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdminContext must be used within an AdminProvider");
  }
  return context;
}

// Helper function to convert role_id to role string
function getRoleFromRoleId(role_id: number): UserRole {
  switch (role_id) {
    case ROLES.USER:
      return "user";
    case ROLES.EMPLOYEE:
      return "employee";
    case ROLES.ADMIN:
      return "admin";
    default:
      return null;
  }
}

// Authentication service
class AuthService {
  static validateAccessToken(): string | null {
    const accessToken = Cookies.get("accessToken");
    return accessToken || null;
  }

  static getRoleFromToken(): number | null {
    const role = getRoleFromToken();
    return role || null;
  }

  static clearTokens(): void {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
  }

  static getCognitoLogoutUrl(): string {
    const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
    // const logoutUri = "https://tixcine.vercel.app";
    const logoutUri = "https://tixcine.vercel.app";
    const cognitoDomain =
      "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

    return `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
      logoutUri
    )}`;
  }
}

// Permission service
class PermissionService {
  static hasPermission(userRole: UserRole, requiredRole: UserRole): boolean {
    if (!userRole) return false;
    if (userRole === "admin") return true;
    if (
      userRole === "employee" &&
      (requiredRole === "employee" || requiredRole === "staff")
    ) {
      return true;
    }

    return false;
  }

  static canAccessDashboard(userRole: UserRole): boolean {
    return userRole === "admin";
  }
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const auth = useAuth();

  // Set up global logout function
  useEffect(() => {
    window.logoutUser = async () => {
      sessionStorage.clear();
      await authApi.logout();

      const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
      const logoutUri = "https://tixcine.vercel.app";
      // const logoutUri = "https://tixcine.vercel.app";
      const cognitoDomain =
        "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

      window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        logoutUri
      )}`;
    };
  }, []);

  const checkAuth = useCallback(() => {
    setIsLoading(true);

    try {
      // Check if user is authenticated via Cognito
      if (!auth.isAuthenticated || !auth.user) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const accessToken = AuthService.validateAccessToken();

      if (!accessToken) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const role_id = AuthService.getRoleFromToken();

      if (!role_id) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      const role = getRoleFromRoleId(role_id);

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
  }, [auth.isAuthenticated, auth.user]);

  const hasPermission = useCallback(
    (requiredRole: UserRole): boolean => {
      return PermissionService.hasPermission(user?.role || null, requiredRole);
    },
    [user?.role]
  );

  const canAccessDashboard = PermissionService.canAccessDashboard(
    user?.role || null
  );

  const logout = useCallback(async () => {
    AuthService.clearTokens();
    setUser(null);
    setIsAuthenticated(false);

    if (window.logoutUser) {
      await window.logoutUser();
    } else {
      await auth.signoutRedirect();
    }
  }, [auth]);

  useEffect(() => {
    if (!auth.isLoading) {
      checkAuth();
    }
  }, [auth.isLoading, auth.isAuthenticated, auth.user, checkAuth]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!auth.isLoading) {
        checkAuth();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [auth.isLoading, checkAuth]);

  const value: AdminContextType = {
    user,
    isAuthenticated,
    isLoading,
    hasPermission,
    canAccessDashboard,
    logout,
    checkAuth,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}
