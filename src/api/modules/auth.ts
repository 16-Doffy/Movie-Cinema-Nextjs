"use client";

import Cookies from "js-cookie";
import { buildUrl, fetcher, handleApiError } from "../utils";
import { getRoleFromToken } from "@/lib/getRoleFromToken";

const AUTH_ERRORS = {
  INVALID_PROFILE: "Invalid OIDC profile data",
  LOGIN_FAILED: "Failed to send user data",
  LOGOUT_FAILED: "Logout failed",
  REFRESH_FAILED: "Refresh token failed",
} as const;

const TOKEN_KEYS = {
  ACCESS: "accessToken",
  REFRESH: "refreshToken",
} as const;

export const authApi = {
  /**
   * Gửi thông tin user về backend để nhận token BE.
   * Lưu access & refresh token vào cookie.
   */
  loginWithOidc: async (profile: any) => {
    if (!profile?.sub || !profile?.email) {
      throw new Error(AUTH_ERRORS.INVALID_PROFILE);
    }

    const userData = {
      sub: profile.sub,
      email: profile.email,
      name: profile.name || "",
      picture: profile.picture || "",
    };

    try {
      const data = await fetcher(
        buildUrl("/auth/login"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(userData),
        },
        { auth: false }
      );

      Cookies.set(TOKEN_KEYS.ACCESS, data.token.access_token, {
        path: "/",
        secure: true,
      });

      Cookies.set(TOKEN_KEYS.REFRESH, data.token.refresh_token, {
        path: "/",
        secure: true,
      });

      const role = getRoleFromToken();
      // const role = 3;
      const redirected = sessionStorage.getItem("hasRedirected");

      if (!redirected) {
        // if (role === 1) window.location.href = "/";
        if (role === 2) window.location.href = "/admin";
        else if (role === 3) window.location.href = "/admin";

        sessionStorage.setItem("hasRedirected", "true");
      }

      console.log("✅ User data:", userData);
      console.log("✅ Access token:", data.token.access_token);
      console.log("✅ Refresh token:", data.token.refresh_token);
      console.log("✅ Bearer set:", `Bearer ${data.token.access_token}`);
      return data;
    } catch (error) {
      console.error("❌", AUTH_ERRORS.LOGIN_FAILED, error);
      console.log("✅ User data:", userData);
      handleApiError(error);
    }
  },

  /**
   * Gửi refresh token để nhận access token mới
   * @returns new access token hoặc undefined nếu thất bại
   */
  refreshToken: async (): Promise<string | undefined> => {
    const storedRefreshToken = Cookies.get(TOKEN_KEYS.REFRESH);

    if (!storedRefreshToken) {
      console.warn("❌ No refresh token found in cookies");
      return;
    }

    try {
      const res = await fetcher(
        buildUrl("/auth/refreshToken"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: storedRefreshToken }),
        },
        { auth: false }
      );

      if (!res.ok) {
        const errorText = await res.text();
        console.error(`❌ Refresh failed: ${res.status} - ${errorText}`);
        throw new Error(AUTH_ERRORS.REFRESH_FAILED);
      }

      const data = await res.json();
      const newAccessToken = data.access_token;

      if (!newAccessToken) {
        console.error("❌ No access_token received in response");
        return;
      }

      Cookies.set(TOKEN_KEYS.ACCESS, newAccessToken, {
        path: "/",
        secure: true,
      });

      console.log("✅ Refreshed access token:", newAccessToken);
      return newAccessToken;
    } catch (err) {
      console.error("❌ Failed to refresh token:", err);
      handleApiError(err);
    }
  },

  /**
   * Gọi để logout user
   */

  logout: async () => {
    const refreshToken = Cookies.get(TOKEN_KEYS.REFRESH) ?? "";
    const accessToken = Cookies.get("accessToken") ?? "";

    if (!accessToken) {
      console.warn("Access token không có, thử refresh...");
      const newAccessToken = await authApi.refreshToken();

      if (!newAccessToken) {
        console.warn("Không có access token sau khi refresh");
        return;
      }

      Cookies.set(TOKEN_KEYS.ACCESS, newAccessToken, {
        path: "/",
        secure: true,
      });
    }

    try {
      const data = await fetcher(buildUrl("/auth/logout"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      console.log("Logout thành công:", data);
    } catch (error) {
      console.error("Failed", AUTH_ERRORS.LOGOUT_FAILED, error);
      handleApiError(error);
    } finally {
      Cookies.remove(TOKEN_KEYS.ACCESS);
      Cookies.remove(TOKEN_KEYS.REFRESH);
    }
  },
};
