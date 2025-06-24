// lib/tokenUtils.ts
import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";

export type JwtPayload = {
  username?: string;
  account_id?: string;
  role_id: number;
  iat?: number;
  exp?: number;
};

/**
 * Trích xuất role_id từ access token trong cookie
 * @returns role_id (number) hoặc undefined nếu lỗi
 */
export function getRoleFromToken(): number | undefined {
  const token = Cookies.get("accessToken");

  if (!token) return undefined;

  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.role_id;
  } catch (e) {
    console.error("❌ Failed to decode accessToken:", e);
    return undefined;
  }
}
