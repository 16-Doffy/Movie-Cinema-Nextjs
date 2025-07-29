"use client";

import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";
import { authApi } from "@/api";
import AlertModal from "@/components/ui/AlertModal";

// Tạo global function để logout từ header
declare global {
  interface Window {
    logoutUser: () => Promise<void>;
  }
}

export default function AuthHandler() {
  const auth = useAuth();
  const [showBannedDialog, setShowBannedDialog] = useState(false);

  // Tạo global logout function
  useEffect(() => {
    window.logoutUser = async () => {
      sessionStorage.clear();
      await authApi.logout();

      const clientId = "7q6v2g032v96m0ft5tt3sdpjb2";
      const logoutUri = "http://localhost:3000";
      const cognitoDomain =
        "https://ap-southeast-2oknp9gl6g.auth.ap-southeast-2.amazoncognito.com";

      window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(
        logoutUri
      )}`;
    };
  }, []);

  // Kiểm tra xem có cần hiển thị popup banned không
  useEffect(() => {
    // Chỉ check khi user chưa đăng nhập hoặc đang loading
    if (auth.isLoading || !auth.isAuthenticated) {
      const shouldShowBannedDialog = sessionStorage.getItem("showBannedDialog");
      if (shouldShowBannedDialog === "true") {
        // Chỉ hiện dialog, không gọi logout (tránh duplicate)
        setShowBannedDialog(true);
        sessionStorage.removeItem("showBannedDialog");
      }
    }
  }, [auth.isLoading, auth.isAuthenticated]);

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

        // Kiểm tra error để detect banned account
        // Có thể là HTTP 403 hoặc "Invalid response: No token received" từ banned account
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

          // Lưu vào sessionStorage để đảm bảo popup hiện sau khi redirect
          sessionStorage.setItem("showBannedDialog", "true");

          // Hiện dialog trước
          setShowBannedDialog(true);

          // Gọi logout sau khi dialog đã hiện
          setTimeout(async () => {
            if (window.logoutUser) {
              await window.logoutUser();
            }
          }, 3000); // Delay 2 giây để user đọc dialog
        }
      }
    };

    syncWithBackend();
  }, [auth.isAuthenticated, auth.user]);

  return (
    <>
      {/* {process.env.NODE_ENV === "development" && (
        <button
          onClick={() => setShowBannedDialog(true)}
          className="fixed top-4 right-4 z-50 bg-red-600 text-white px-4 py-2 rounded"
        >
          Tin nóng tin nóng !!!!!!!!!!!!!
        </button>
      )} */}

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
