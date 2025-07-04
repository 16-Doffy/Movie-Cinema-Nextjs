// src/api/utils.ts

export const BASE_URL = "https://benestjs-production.up.railway.app";

export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

import Cookies from "js-cookie";
import { authApi } from "@/api";

/**
 * Fetcher thông minh hỗ trợ auth, refresh token và build URL
 * @param endpoint - URL hoặc endpoint (sẽ tự build nếu là string bắt đầu bằng "/")
 * @param init - Fetch config
 * @param options - Tùy chọn (auth: true/false)
 * 
 * 
 * Cách dùng sau khi tích hợp:
  Authenticated API: (có token)
  const user = await fetcher("/users/me"); // tự buil URL + gắn token

  Public API: (ko cần token)
  const data = await fetcher("/public/movies", {method, header, body}, { auth: false }); // chỉ build URL, không gắn token
 * 
 */
export const fetcher = async (
  endpoint: string | RequestInfo,
  init: RequestInit = {},
  options: { auth?: boolean } = { auth: true }
) => {
  try {
    const config = { ...init };
    const url =
      typeof endpoint === "string" && endpoint.startsWith("/")
        ? buildUrl(endpoint)
        : endpoint;

    // Nếu cần token
    if (options.auth) {
      let accessToken = Cookies.get("accessToken") ?? "";

      config.headers = {
        ...(config.headers || {}),
        Authorization: `Bearer ${accessToken}`,
      };

      let response = await fetch(url, config);

      // Token hết hạn, thử refresh
      if (response.status === 401) {
        try {
          const newToken = await authApi.refreshToken();
          accessToken = newToken ?? "";

          if (!accessToken) {
            // Thay vì hard redirect, có thể emit event hoặc throw error
            throw new Error("Unable to refresh token");
          }

          config.headers = {
            ...(config.headers || {}),
            Authorization: `Bearer ${accessToken}`,
          };

          response = await fetch(url, config);
        } catch (refreshError) {
          console.error("❌ Token refresh failed:", refreshError);
          // Có thể redirect hoặc throw error tùy context
          window.location.href = "/";
          return;
        }
      }

      if (!response.ok) {
        throw new Error(`❌ API Error ${response.status}`);
      }

      return response.json();
    }

    // Không cần token (public API)
    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`❌ Public API Error ${response.status}`);
    }

    return response.json();
  } catch (err) {
    handleApiError(err);
  }
};
export const handleApiError = (error: unknown) => {
  console.error(
    "API Error:",
    error,
    error instanceof Error ? error.message : "Unknown error"
  );
  // Re-throw the error to preserve the message
  if (error instanceof Error) {
    return error.message;
  }
  return new Error("An unknown error occurred");
};
