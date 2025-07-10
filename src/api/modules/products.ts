import { buildUrl, fetcher, handleApiError } from "../utils";
import Cookies from "js-cookie";

// Based on backend Product entity and DTOs
export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  type: string;
  discount?: number;
  description?: string;
  image?: string;
}

export interface CreateProductDto {
  name?: string;
  price?: string;
  category?: string;
  type?: "food" | "drink" | "combo";
  discount?: number;
  is_deleted?: boolean;
}

export interface UpdateProductDto {
  name?: string;
  price?: string;
  category?: string;
  type?: "food" | "drink" | "combo";
  discount?: number;
  is_deleted?: boolean;
}

export const productsApi = {
  // Get all products - GET /products/user
  async getAllProducts(): Promise<Product[]> {
    try {
      const data = await fetcher(buildUrl("/products/user"));
      
      // Validate that data is an array before returning
      if (!Array.isArray(data)) {
        console.error("❌ Products API returned non-array data:", data);
        return [];
      }
      
      return data;
    } catch (error) {
      console.error("Failed to fetch products:", error);
      handleApiError(error);
      return []; // Return empty array instead of throwing
    }
  },

  // Get product by ID - GET /products/:id
  async getProductById(id: number): Promise<Product> {
    try {
      const data = await fetcher(buildUrl(`/products/${id}`));
      return data || {};
    } catch (error) {
      console.error(`Failed to fetch product ${id}:`, error);
      handleApiError(error);
      return {} as Product; // Return empty object instead of throwing
    }
  },

  // Create new product (admin/employee only) - POST /products
  async createProduct(productData: CreateProductDto): Promise<Product> {
    try {
      const data = await fetcher(buildUrl("/products"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });
      return data || {};
    } catch (error) {
      console.error("Failed to create product:", error);
      handleApiError(error);
      throw error;
    }
  },

  // Update product (admin/employee only) - PUT /products/:id
  async updateProduct(
    id: number,
    productData: UpdateProductDto
  ): Promise<Product> {
    try {
      const data = await fetcher(buildUrl(`/products/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });
      return data || {};
    } catch (error) {
      console.error(`Failed to update product ${id}:`, error);
      handleApiError(error);
      throw error;
    }
  },

  // Delete product (admin/employee only) - DELETE /products/:id
  async deleteProduct(id: number): Promise<{ message: string }> {
    try {
      const data = await fetcher(buildUrl(`/products/${id}`), {
        method: "DELETE",
      });
      return data || { message: "Product deletion failed" };
    } catch (error) {
      console.error(`Failed to delete product ${id}:`, error);
      handleApiError(error);
      throw error;
    }
  },
};
