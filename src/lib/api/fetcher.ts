// src/lib/api/fetcher.ts
import Cookies from "js-cookie";
import { authApi } from "@/api";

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
    const newToken = await authApi.refreshToken();
    accessToken = newToken ?? "";

    if (accessToken) {
      (
        config.headers as Record<string, string>
      ).Authorization = `Bearer ${accessToken}`;
      response = await fetch(resource, config); // Gửi lại
    }
  }
<<<<<<< Updated upstream
=======
  // if (!accessToken) {
  //   window.location.href = "/";
  //   return;
  // }
>>>>>>> Stashed changes

  if (!response.ok) throw new Error("Fetch failed");

  return response.json();
};
