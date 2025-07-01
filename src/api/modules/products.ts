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
  // Get all products - GET /products
  // async getAllProducts(): Promise<Product[]> {
  //   try {
  //     const accessToken = Cookies.get("accessToken");
  //     console.log("accessToken in getAllProducts:", accessToken);
  //     const res = await fetch(buildUrl("/products"), { credentials: "include" });
  //     const response = await res.json();
  //     return response.data || [];
  //   } catch (error) {
  //     handleApiError(error);
  //     throw error;
  //   }
   async getAllProducts(): Promise<Product[]> {
    try {
      return await fetcher(buildUrl("/products"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }

  },

  // Get product by ID - GET /products/:id
  async getProductById(id: number): Promise<Product> {
    try {
      const res = await fetch(buildUrl(`/products/${id}`), { credentials: "include" });
      const response = await res.json();
      return response.data || {};
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create new product (admin/employee only) - POST /products
  async createProduct(productData: CreateProductDto): Promise<Product> {
    try {
      const res = await fetch(buildUrl("/products"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
        credentials: "include",
      });
      const response = await res.json();
      return response.data || {};
    } catch (error) {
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
      const res = await fetch(buildUrl(`/products/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
        credentials: "include",
      });
      const response = await res.json();
      return response.data || {};
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Delete product (admin/employee only) - DELETE /products/:id
  async deleteProduct(id: number): Promise<{ message: string }> {
    try {
      const res = await fetch(buildUrl(`/products/${id}`), {
        method: "DELETE",
        credentials: "include",
      });
      const response = await res.json();
      return response.data || { message: "Product deletion failed" };
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
