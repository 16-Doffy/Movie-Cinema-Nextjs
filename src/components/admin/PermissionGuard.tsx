"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAdminContext, UserRole } from "@/contexts/AdminContext";
import { PermissionDenied } from "./PermissionDenied";
import Spinner from "@/components/common/Spinner";
import { useAuth } from "react-oidc-context";

interface PermissionGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  fallback?: React.ReactNode;
}

export function PermissionGuard({ 
  children, 
  requiredRole = 'employee',
  fallback 
}: PermissionGuardProps) {
  const { user, isAuthenticated, isLoading, hasPermission, canAccessAnalytics, canAccessDashboard } = useAdminContext();
  const router = useRouter();
  const pathname = usePathname();
  const auth = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Not authenticated via Cognito, trigger sign in
      if (!auth.isLoading && !auth.isAuthenticated) {
        auth.signinRedirect();
      }
      return;
    }

    if (!isLoading && isAuthenticated && user) {
      // Handle role-based default redirects
      if (pathname === "/admin" && user.role === 'employee') {
        // Employee/staff should be redirected to employee-booking by default
        router.push("/admin/employee-booking");
        return;
      }

      // Check specific page permissions
      if (pathname === "/admin/analytics" && !canAccessAnalytics) {
        // Show permission denied for analytics
        return;
      }

      if (pathname === "/admin" && !canAccessDashboard) {
        // Show permission denied for dashboard
        return;
      }
    }
  }, [isLoading, isAuthenticated, user, pathname, router, canAccessAnalytics, canAccessDashboard, auth]);

  // Show loading spinner while checking authentication
  if (isLoading || auth.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center">
        <div className="text-center">
          <Spinner />
          <p className="mt-4 text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // Not authenticated via Cognito
  if (!auth.isAuthenticated) {
    return (
      <PermissionDenied 
        message="You need to be logged in to access this page."
        redirectTo="/"
      />
    );
  }

  // Not authenticated for admin
  if (!isAuthenticated) {
    return (
      <PermissionDenied 
        message="You need to be logged in to access this page."
        redirectTo="/"
      />
    );
  }

  // No user data
  if (!user) {
    return (
      <PermissionDenied 
        message="Unable to verify your account. Please log in again."
        redirectTo="/"
      />
    );
  }

  // Check specific page permissions
  if (pathname === "/admin/analytics" && !canAccessAnalytics) {
    return (
      <PermissionDenied 
        message="Only administrators can access the analytics dashboard."
        redirectTo="/admin/employee-booking"
      />
    );
  }

  if (pathname === "/admin" && !canAccessDashboard) {
    return (
      <PermissionDenied 
        message="Only administrators can access the main dashboard."
        redirectTo="/admin/employee-booking"
      />
    );
  }

  // Check general role permission
  if (requiredRole && !hasPermission(requiredRole)) {
    return fallback || (
      <PermissionDenied 
        message={`You need ${requiredRole} privileges to access this page.`}
        redirectTo="/admin/employee-booking"
      />
    );
  }

  // All checks passed, render children
  return <>{children}</>;
}

// Higher-order component for easier usage
export function withPermissionGuard<P extends object>(
  Component: React.ComponentType<P>,
  requiredRole?: UserRole
) {
  return function PermissionGuardedComponent(props: P) {
    return (
      <PermissionGuard requiredRole={requiredRole}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
} 