// src/api/utils.ts
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";
export const BASE_URL = "https://benestjs-production-shu.up.railway.app";
export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

const refreshTokenInternal = async (): Promise<string | undefined> => {
  const storedRefreshToken = Cookies.get("refreshToken");

  if (!storedRefreshToken) {
    console.warn("❌ No refresh token found in cookies");
    return undefined;
  }

  try {
    const response = await fetch(buildUrl("/auth/refreshToken"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: storedRefreshToken }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const newAccessToken = data.access_token;

    if (!newAccessToken) {
      console.error("❌ No access_token received in response");
      return undefined;
    }

    Cookies.set("accessToken", newAccessToken, {
      path: "/",
      secure: true,
    });

    console.log("✅ Refreshed access token:", newAccessToken);
    return newAccessToken;
  } catch (err) {
    console.error("❌ Failed to refresh token:", err);

    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    return undefined;
  }
};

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
          const newToken = await refreshTokenInternal();

          if (!newToken) {
            throw new Error("Unable to refresh token");
          }

          config.headers = {
            ...(config.headers || {}),
            Authorization: `Bearer ${newToken}`,
          };

          response = await fetch(url, config);
        } catch (refreshError) {
          console.error("❌ Token refresh failed:", refreshError);

          // Redirect to login on authentication failure
          if (typeof window !== "undefined") {
            // window.location.href = "/login";
          }
          throw new Error("Authentication failed");
        }
      }
      //old
      // if (!response.ok) {
      //   throw new Error(`❌ API Error ${response.status}`);
      // }
      //new 
      if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const errorMessage =
        errorBody?.message || `❌ API Error ${response.status}`;
      throw new Error(errorMessage);
    }

      try {
        return await response.json();
      } catch (jsonError) {
        console.error('Failed to parse JSON response:', jsonError);
        throw new Error('Invalid response format from server');
      }
    }

    // Không cần token (public API)
    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'No error details');
      console.error(`Public API Error ${response.status}:`, errorText);
      throw new Error(`❌ Public API Error ${response.status}`);
    }

    try {
      return await response.json();
    } catch (jsonError) {
      console.error('Failed to parse JSON response:', jsonError);
      throw new Error('Invalid response format from server');
    }
  } catch (err) {
    console.error("API Error:", err);
    throw err; // Re-throw the error instead of returning string
  }
};

export const handleApiError = (error: unknown) => {
  // Delete this after production=============
  console.error(
    "API Error:",
    error,
    error instanceof Error ? error.message : "Unknown error"
  );
  //==========================================
  const errorMessage =
    error instanceof Error ? error.message : "An unknown error occurred";

  // Show user-friendly toast notification
  toast.error(errorMessage, {
    duration: 4000,
    position: "top-right",
  });

  // Re-throw the error to preserve the message
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("An unknown error occurred");
};
