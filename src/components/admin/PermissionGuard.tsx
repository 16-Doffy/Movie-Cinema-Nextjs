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
  requiredRole = "employee",
  fallback,
}: PermissionGuardProps) {
  const {
    user,
    isAuthenticated,
    isLoading,
    hasPermission,
    canAccessAnalytics,
    canAccessDashboard,
  } = useAdminContext();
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
      if (pathname === "/admin" && user.role === "employee") {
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
  }, [
    isLoading,
    isAuthenticated,
    user,
    pathname,
    router,
    canAccessAnalytics,
    canAccessDashboard,
    auth,
  ]);

  // Show loading spinner while checking authentication
  if (isLoading || auth.isLoading) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Enhanced Animated Background Elements - matching Schedule Management */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
          {/* Additional ambient particles */}
          <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-emerald-500/3 rounded-full blur-2xl animate-pulse animation-delay-1000" />
          <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-blue-500/3 rounded-full blur-2xl animate-pulse animation-delay-3000" />
          {/* Floating geometric elements */}
          <div className="absolute top-10 right-1/3 w-6 h-6 bg-primary/10 rounded rotate-45 animate-float animation-delay-2000" />
          <div className="absolute bottom-1/3 left-10 w-4 h-4 bg-rose-500/10 rounded-full animate-float animation-delay-4000" />
          <div className="absolute top-2/3 right-20 w-8 h-8 bg-violet-500/10 rotate-12 animate-float animation-delay-1000" />
          {/* Subtle moving grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
              backgroundSize: "20px 20px",
              animation: "grid-move 20s linear infinite",
            }}
          />
        </div>

        <div className="container mx-auto p-6 flex items-center justify-center min-h-screen relative z-10">
          <div className="max-w-lg w-full">
            {/* Enhanced Glass Morphism Card - matching Schedule Management style */}
            <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
              <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

              <div className="relative p-8 md:p-12 text-center group">
                {/* Enhanced Loading Icon with Cinema Theme */}
                <div className="relative mx-auto w-20 h-20 mb-8">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80 rounded-full animate-pulse opacity-20"></div>
                  <div className="relative w-full h-full bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center shadow-lg">
                    <Spinner />
                  </div>
                </div>

                {/* Enhanced Loading Text with Cinema Typography */}
                <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 mb-4">
                  Checking Permissions
                </h2>
                <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 mb-6">
                  Please wait while we verify your access...
                </p>

                {/* Enhanced Loading Progress Indicator with Glass Effect */}
                <div className="relative overflow-hidden glass-effect-strong border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-lg mb-6 animate-fade-in animation-delay-600">
                  <div className="w-full bg-muted/20 rounded-lg h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary to-primary/80 h-2 rounded-lg animate-pulse"
                      style={{ width: "60%" }}
                    ></div>
                  </div>
                </div>

                {/* Enhanced Loading Dots with Primary Theme */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not authenticated via Cognito
  if (!auth.isAuthenticated) {
    return (
      <PermissionDenied
        message="Please sign in with your account to access the admin panel."
        redirectTo="/"
      />
    );
  }

  // Not authenticated for admin
  if (!isAuthenticated) {
    return (
      <PermissionDenied
        message="Your session has expired. Please sign in again to continue."
        redirectTo="/"
      />
    );
  }

  // No user data
  if (!user) {
    return (
      <PermissionDenied
        message="Unable to load your account information. Please try signing in again."
        redirectTo="/"
      />
    );
  }

  // Check specific page permissions
  if (pathname === "/admin/analytics" && !canAccessAnalytics) {
    return (
      <PermissionDenied
        message="Analytics dashboard access is restricted to administrators only. Contact your admin for access."
        redirectTo="/admin/employee-booking"
      />
    );
  }

  if (pathname === "/admin" && !canAccessDashboard) {
    return (
      <PermissionDenied
        message="Main dashboard access is restricted to administrators only. You can access employee booking instead."
        redirectTo="/admin/employee-booking"
      />
    );
  }

  // Check general role permission
  if (requiredRole && !hasPermission(requiredRole)) {
    return (
      fallback || (
        <PermissionDenied
          message={`This page requires ${requiredRole} level access. Your current role doesn't have sufficient permissions.`}
          redirectTo="/admin/employee-booking"
        />
      )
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
