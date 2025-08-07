"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useAuth } from "react-oidc-context";
import { authApi } from "@/api";
import AlertModal from "@/components/ui/AlertModal";
import { getRoleFromToken } from "@/lib/getRoleFromToken";

declare global {
  interface Window {
    logoutUser: () => Promise<void>;
  }
}

export default function AuthHandler() {
  const auth = useAuth();
  const [showBannedDialog, setShowBannedDialog] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastCheckRef = useRef<number>(0);

  // Tạo global logout function
  useEffect(() => {
    window.logoutUser = async () => {
      lastCheckRef.current = 0;
      // Clear storage
      sessionStorage.clear();
      localStorage.clear();
      // Call backend logout
      try {
        await authApi.logout();
      } catch (apiError) {
        console.warn("Backend logout failed:", apiError);
      }
      // Clear OIDC session
      try {
        await auth.removeUser();
      } catch (oidcError) {
        console.warn("OIDC user removal failed:", oidcError);
      }
      // Manual Cognito logout
      const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
      // const logoutUri = "http://localhost:3000";
      const logoutUri = "https://tixcine.vercel.app";  
      const cognitoDomain =
        "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";
      window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        logoutUri
      )}`;
    };
  }, []);

  // Bỏ check banned phía client (decode token)
  // useEffect checkBannedStatus đã được loại bỏ

  useEffect(() => {
    if (auth.isLoading || !auth.isAuthenticated) {
      const shouldShowBannedDialog = sessionStorage.getItem("showBannedDialog");
      if (shouldShowBannedDialog === "true") {
        setShowBannedDialog(true);
        sessionStorage.removeItem("showBannedDialog");
      }
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  // Không cần check lại khi user activity nữa

  useEffect(() => {
    const syncWithBackend = async () => {
      if (!auth.isAuthenticated || !auth.user?.profile) return;
      const hasSynced = sessionStorage.getItem("hasSynced");
      if (hasSynced) return;
      try {
        await authApi.loginWithOidc(auth.user.profile);
        sessionStorage.setItem("hasSynced", "true");
        // Clear banned dialog flag khi đăng nhập thành công
        sessionStorage.removeItem("showBannedDialog");
        setShowBannedDialog(false);
      } catch (error: any) {
        console.error("Login sync failed:", error);
        // Nếu backend trả về lỗi xác thực (token hết hạn, authenticated failed), chỉ logout, không show dialog banned
        const isAuthFailed =
          error?.message?.toLowerCase().includes("authenticated failed") ||
          error?.message?.toLowerCase().includes("token expired") ||
          error?.status === 401 ||
          error?.response?.status === 401;
        // Nếu backend trả về lỗi banned (403, các message liên quan đến banned/disabled), show dialog banned
        const isBanned =
          error?.message === "banned" ||
          error?.message === "Account is disabled" ||
          error?.status === 403 ||
          error?.response?.status === 403 ||
          error?.message?.toLowerCase().includes("invalid") ||
          error?.message?.toLowerCase().includes("disabled");

        // Kiểm tra nếu là lỗi từ fallback login (user bị banned)
        const isFallbackLoginFailed =
        error?.response?.status === 401 ||
          error?.message?.toLowerCase().includes("fallback login failed") ||
          error?.message?.toLowerCase().includes("user might be banned");

        if (isBanned || isFallbackLoginFailed) {
          console.warn(
            "Account is banned or inactive. Logging out and showing dialog..."
          );
          sessionStorage.setItem("showBannedDialog", "true");
          setShowBannedDialog(true);
          setTimeout(async () => {
            if (window.logoutUser) {
              await window.logoutUser();
            }
          }, 3000);
        } else if (isAuthFailed) {
          // Nếu chỉ là lỗi xác thực, logout luôn, không show dialog
          if (window.logoutUser) {
            await window.logoutUser();
          }
        }
      }
    };
    syncWithBackend();
  }, [auth.isAuthenticated, auth.user]);

  return (
    <>
      <AlertModal
        isOpen={showBannedDialog}
        onClose={() => {
          setShowBannedDialog(false);
          // Clear sessionStorage khi user đóng dialog
          sessionStorage.removeItem("showBannedDialog");
        }}
        variant="error"
        title="Your account has been banned"
        message="Please contact admin to get support."
      />
    </>
  );
}
