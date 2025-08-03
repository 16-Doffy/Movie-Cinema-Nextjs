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

      if (!data || !data.token) {
        throw new Error("Invalid response: No token received");
      }

      Cookies.set(TOKEN_KEYS.ACCESS, data.token.access_token, {
        path: "/",
        secure: true,
      });

      Cookies.set("userId", profile.sub, {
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

      // console.log("✅ User data:", userData);
      // console.log("✅ Access token:", data.token.access_token);
      // console.log("✅ Refresh token:", data.token.refresh_token);
      // console.log("✅ Bearer set:", `Bearer ${data.token.access_token}`);
      return data;
    } catch (error: any) {
      console.error("❌", AUTH_ERRORS.LOGIN_FAILED, error);
      console.log("✅ User data:", userData);

      // Nếu error có message chứa status code, extract ra
      if (error?.message?.includes("Public API Error 403")) {
        const enhancedError = new Error(error.message);
        (enhancedError as any).status = 403;
        throw enhancedError;
      }

      // Re-throw error để AuthHandler có thể xử lý
      throw error;
    }
  },

  logout: async () => {
    const refreshToken = Cookies.get(TOKEN_KEYS.REFRESH) ?? "";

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
    } finally {
      Cookies.remove(TOKEN_KEYS.ACCESS);
      Cookies.remove(TOKEN_KEYS.REFRESH);
    }
  },
};
