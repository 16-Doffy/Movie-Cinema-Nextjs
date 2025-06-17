"use client";

import { useEffect } from "react";
import { useAuth } from "react-oidc-context";
import Cookies from "js-cookie";

export const authApi = {
  /**
   * Gửi thông tin người dùng OIDC (AWS Cognito) về backend để nhận token BE.
   * Lưu access & refresh token vào cookie.
   */
  loginWithOidc: async (profile: any) => {
    const userData = {
      sub: profile.sub,
      email: profile.email,
      name: profile.name || "",
      picture: profile.picture || "",
    };

    try {
      const res = await fetch(
        "https://benestjs-production.up.railway.app/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userData),
        }
      );

      if (!res.ok) throw new Error("Failed to send user data");

      const data = await res.json();

      // ✅ Lưu access và refresh token vào cookie
      Cookies.set("accessToken", data.token.access_token, {
        path: "/",
        secure: true,
      });
      Cookies.set("refreshToken", data.token.refresh_token, {
        path: "/",
        secure: true,
      });

      const accessToken = Cookies.get("accessToken") ?? "";
      if (!accessToken) {
        console.error("❌ Access token not found in cookies");
        return;
      }
      console.log("✅ Access token saved to cookies:", accessToken);
      const refreshToken = Cookies.get("refreshToken") ?? "";
      if (!refreshToken) {
        console.error("❌ Refresh token not found in cookies");
        return;
      }
      console.log("✅ Refresh token saved to cookies:", refreshToken);
      console.log("✅ Token saved to cookies:", data);

      return data;
    } catch (error) {
      console.error("❌ Error sending user data:", error);
    }
  },

  /**
   * Gọi để logout user (xóa token BE khỏi cookie)
   */
  logout: async () => {
    const refreshToken = Cookies.get("refreshToken") ?? "";

    // Gửi logout cho backend nếu cần
    try {
      await fetch("https://benestjs-production.up.railway.app/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(refreshToken),
      });
    } catch (err) {
      console.error("Error during logout:", err);
    }
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
  },
};
