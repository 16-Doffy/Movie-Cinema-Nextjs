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
      // sessionStorage.clear();
      // Clear localStorage instead to preserve session during payment
      localStorage.removeItem("payment_auth_state");
      await authApi.logout();

      const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
      const logoutUri = "https://tixcine.vercel.app";
      const cognitoDomain =
        "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

      window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        logoutUri
      )}`;
    };
  }, []);

  // Function để check banned status từ JWT token (không gọi API)
  const checkBannedStatus = useCallback(async () => {
    if (!auth.isAuthenticated || !auth.user?.profile) return;

    const now = Date.now();
    // Tránh check quá thường xuyên (tối thiểu 30 giây)
    if (now - lastCheckRef.current < 300000) return;

    lastCheckRef.current = now;

    try {
      const role = getRoleFromToken();

      // Check nếu role_id không phải 1, 2, 3 (user, employee, admin)
      // role = 1: user, 2: employee, 3: admin
      // role = 0 hoặc undefined: banned/inactive
      const isBanned = role === 0 || role === undefined || role === null;

      if (isBanned) {
        console.warn("Account is banned during active session. Logging out...");

        // Hiện dialog ngay lập tức
        setShowBannedDialog(true);

        // Logout sau 3 giây
        setTimeout(async () => {
          if (window.logoutUser) {
            await window.logoutUser();
          }
        }, 3000);
      }
    } catch (error: any) {
      console.error("Token check failed:", error);
      // Nếu không decode được token, có thể token đã expired
      // Không cần làm gì vì user sẽ tự logout khi token hết hạn
    }
  }, [auth.isAuthenticated, auth.user]);

  useEffect(() => {
    if (auth.isLoading || !auth.isAuthenticated) {
      const shouldShowBannedDialog = sessionStorage.getItem("showBannedDialog");
      if (shouldShowBannedDialog === "true") {
        setShowBannedDialog(true);
        sessionStorage.removeItem("showBannedDialog");
      }
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  useEffect(() => {
    if (auth.isAuthenticated && auth.user?.profile) {
      intervalRef.current = setInterval(checkBannedStatus, 300000);

      const handleUserActivity = () => {
        checkBannedStatus();
      };

      window.addEventListener("click", handleUserActivity);
      window.addEventListener("keydown", handleUserActivity);
      window.addEventListener("scroll", handleUserActivity);
      window.addEventListener("focus", handleUserActivity);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        window.removeEventListener("click", handleUserActivity);
        window.removeEventListener("keydown", handleUserActivity);
        window.removeEventListener("scroll", handleUserActivity);
        window.removeEventListener("focus", handleUserActivity);
      };
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [auth.isAuthenticated, auth.user, checkBannedStatus]);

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
        console.log("Error details:", {
          status: error?.status,
          responseStatus: error?.response?.status,
          message: error?.message,
          fullError: error,
        });

        const isBanned =
          error?.status === 403 ||
          error?.response?.status === 403 ||
          error?.message?.includes("403") ||
          error?.message?.includes("Forbidden") ||
          error?.message?.includes("Invalid response: No token received");

        if (isBanned) {
          console.warn(
            "Account is banned or inactive. Logging out and showing dialog..."
          );

          // Lưu vào sessionStorage
          sessionStorage.setItem("showBannedDialog", "true");

          // Hiện dialog trước
          setShowBannedDialog(true);

          // Gọi logout sau khi dialog đã hiện
          setTimeout(async () => {
            if (window.logoutUser) {
              await window.logoutUser();
            }
          }, 3000);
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
