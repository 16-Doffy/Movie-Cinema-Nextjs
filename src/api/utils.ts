// src/api/utils.ts

export const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

// Only import client-side dependencies when on client
const isClient = typeof window !== "undefined";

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

    // Nếu cần token và đang ở client side
    if (options.auth && isClient) {
      // Dynamic import for client-side only
      const [{ default: Cookies }, { authApi }] = await Promise.all([
        import("js-cookie"),
        import("@/api")
      ]);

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
          // Only redirect on client side
          if (isClient) {
            window.location.href = "/";
          }
          throw refreshError;
        }
      }

      if (!response.ok) {
        // Try to get error message from response body
        let errorMessage = `❌ Auth API Error ${response.status}: ${response.statusText}`;
        try {
          const errorText = await response.text();
          if (errorText) {
            const errorData = JSON.parse(errorText);
            if (errorData.message) {
              errorMessage = `❌ ${errorData.message}`;
            }
          }
        } catch (parseError) {
          // If we can't parse the error, use the default message
        }
        throw new Error(errorMessage);
      }

      // Handle empty responses (common for DELETE operations)
      const contentType = response.headers.get("content-type");
      const contentLength = response.headers.get("content-length");
      
      // If no content or content-length is 0, return a default success message
      if (contentLength === "0" || (!contentType?.includes("application/json") && !contentType?.includes("text"))) {
        return { message: "Operation completed successfully" };
      }

      // Try to parse as JSON, but handle empty responses
      const text = await response.text();
      if (!text.trim()) {
        return { message: "Operation completed successfully" };
      }

      try {
        return JSON.parse(text);
      } catch (jsonError) {
        // If JSON parsing fails, return the text as message
        return { message: text || "Operation completed successfully" };
      }
    }

    // Không cần token (public API) hoặc server-side
    const response = await fetch(url, config);

    if (!response.ok) {
      // Try to get error message from response body
      let errorMessage = `❌ Public API Error ${response.status}: ${response.statusText}`;
      try {
        const errorText = await response.text();
        if (errorText) {
          const errorData = JSON.parse(errorText);
          if (errorData.message) {
            errorMessage = `❌ ${errorData.message}`;
          }
        }
      } catch (parseError) {
        // If we can't parse the error, use the default message
      }
      throw new Error(errorMessage);
    }

    // Handle empty responses for public API as well
    const contentType = response.headers.get("content-type");
    const contentLength = response.headers.get("content-length");
    
    // If no content or content-length is 0, return a default success message
    if (contentLength === "0" || (!contentType?.includes("application/json") && !contentType?.includes("text"))) {
      return { message: "Operation completed successfully" };
    }

    // Try to parse as JSON, but handle empty responses
    const text = await response.text();
    if (!text.trim()) {
      return { message: "Operation completed successfully" };
    }

    try {
      return JSON.parse(text);
    } catch (jsonError) {
      // If JSON parsing fails, return the text as message
      return { message: text || "Operation completed successfully" };
    }
  } catch (err) {
    handleApiError(err);
    throw err; // Re-throw to allow proper error handling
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
    throw error;
  }
  throw new Error("An unknown error occurred");
};
