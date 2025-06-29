// src/api/utils.ts

export const BASE_URL = "https://benestjs-production.up.railway.app";

export const fetcher = async (...args: Parameters<typeof fetch>) => {
  const response = await fetch(...args);

  if (!response.ok) {
    let errorMessage = "An error occurred while fetching the data.";
    
    try {
      // Try to parse error response to get the 'msg' field
      const errorData = await response.json();
      if (errorData.msg) {
        errorMessage = errorData.msg;
      } else if (errorData.message) {
        errorMessage = errorData.message;
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }
    } catch (parseError) {
      // If JSON parsing fails, use default message or status text
      errorMessage = response.statusText || errorMessage;
    }
    
    const error = new Error(errorMessage);
    throw error;
  }

  return response.json();
};

export const buildUrl = (endpoint: string) => `${BASE_URL}${endpoint}`;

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
        const newToken = await authApi.refreshToken();
        accessToken = newToken ?? "";

        if (!accessToken) {
          window.location.href = "/";
          return;
        }

        config.headers = {
          ...(config.headers || {}),
          Authorization: `Bearer ${accessToken}`,
        };

        response = await fetch(url, config);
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
  console.error("API Error:", error);
  // Re-throw the error to preserve the message
  if (error instanceof Error) {
    throw error;
  }
  throw new Error("An unknown error occurred");
};
