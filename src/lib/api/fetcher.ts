// src/lib/api/fetcher.ts
import Cookies from "js-cookie";
import { refreshToken } from "@/hooks/core/refreshToken";

export const fetcher = async (...args: Parameters<typeof fetch>) => {
  const [resource, config = {}] = args;

  let accessToken = Cookies.get("accessToken") ?? "";

  // Đảm bảo headers tồn tại
  config.headers ??= {};
  (
    config.headers as Record<string, string>
  ).Authorization = `Bearer ${accessToken}`;

  let response = await fetch(resource, config);

  if (response.status === 401) {
    // Token hết hạn, thử refresh
    const newToken = await refreshToken();
    accessToken = newToken ?? "";

    if (accessToken) {
      (
        config.headers as Record<string, string>
      ).Authorization = `Bearer ${accessToken}`;
      response = await fetch(resource, config); // Gửi lại
    }
  }

  if (!response.ok) throw new Error("Fetch failed");

  return response.json();
};
