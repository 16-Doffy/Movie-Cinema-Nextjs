"use client";

import Cookies from "js-cookie";
import { buildUrl, fetcher, handleApiError } from "../utils";
import { jwtDecode } from "jwt-decode";

const AUTH_ERRORS = {
  INVALID_PROFILE: "Invalid OIDC profile data",
  LOGIN_FAILED: "Failed to send user data",
  LOGOUT_FAILED: "Logout failed",
  REFRESH_FAILED: "Refresh token failed",
} as const;

export type JwtPayload = {
  username?: string;
  account_id?: string;
  role_id: number;
  iat?: number;
  exp?: number;
};

const TOKEN_KEYS = {
  ACCESS: "accessToken",
  REFRESH: "refreshToken",
} as const;

export const authApi = {
  /**
   * Gửi thông tin người dùng OIDC (AWS Cognito) về backend để nhận token BE.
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
      const data = await fetcher(buildUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      Cookies.set(TOKEN_KEYS.ACCESS, data.token.access_token, {
        path: "/",
        secure: true,
      });

      Cookies.set(TOKEN_KEYS.REFRESH, data.token.refresh_token, {
        path: "/",
        secure: true,
      });
      const decoded = jwtDecode<JwtPayload>(data.token.access_token);

      console.log("✅ role_id từ accessToken:", decoded.role_id);

      const role = decoded?.role_id ?? 1;
      // const role = 3;
      const redirected = sessionStorage.getItem("hasRedirected");

      if (!redirected) {
        if (role === 1) window.location.href = "/";
        else if (role === 2) window.location.href = "/staff";
        else if (role === 3) window.location.href = "/admin";

        sessionStorage.setItem("hasRedirected", "true");
      }

      console.log("✅ Access token:", data.token.access_token);
      console.log("✅ Refresh token:", data.token.refresh_token);
      console.log("✅ Bearer set:", `Bearer ${data.token.access_token}`);
      return data;
    } catch (error) {
      console.error("❌", AUTH_ERRORS.LOGIN_FAILED, error);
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
      const res = await fetch(buildUrl("/auth/refreshToken"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: storedRefreshToken }),
      });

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
    const accessToken = Cookies.get(TOKEN_KEYS.ACCESS) ?? "";

    if (!accessToken) {
      console.warn("❌ Không có access token để gọi logout");
      return;
    }

    try {
      const res = await fetch(buildUrl("/auth/logout"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },

        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ Logout failed:", res.status, "-", errorText);
        throw new Error(AUTH_ERRORS.LOGOUT_FAILED);
      }

      console.log("✅ Logout thành công");
    } catch (error) {
      console.error("❌", AUTH_ERRORS.LOGOUT_FAILED, error);
      handleApiError(error);
    } finally {
      Cookies.remove(TOKEN_KEYS.ACCESS);
      Cookies.remove(TOKEN_KEYS.REFRESH);
    }
  },
};
