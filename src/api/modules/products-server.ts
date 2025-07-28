// src/api/modules/products-server.ts
import { buildUrl } from "../utils";
import { Product } from "./products";

export const productsServerApi = {
  // Get all products for users (no pagination) - Server-side version
  getAllUser: async (accessToken: string): Promise<Product[]> => {
    try {
      const response = await fetch(buildUrl("/products/user"), {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("❌ Server-side products fetch failed:", error);
      return [];
    }
  },
}; 