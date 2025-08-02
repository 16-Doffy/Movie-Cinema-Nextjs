// src/api/modules/products-server.ts
import { buildUrl } from "../utils";
import { Product } from "./products";

export const productsServerApi = {
  // Get all products for users (no pagination) - Server-side version
  getAllUser: async (accessToken: string): Promise<Product[]> => {
    try {
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(buildUrl("/products/user"), {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 404) {
          console.warn("Products endpoint not found, returning empty array");
          return [];
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        console.error("❌ Server-side products fetch timeout");
      } else {
        console.error("❌ Server-side products fetch failed:", error);
      }
      return [];
    }
  },
}; 