import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";

// Based on backend Product entity and DTOs
export interface Product {
  id: number;
  name?: string;
  type?: "food" | "drink" | "combo";
  category?: string;
  price?: string; // Decimal as string in backend
  discount?: number; // Percentage
  is_deleted?: boolean;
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
      return await fetcher(buildUrl(`/products/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create new product (admin/employee only) - POST /products
  async createProduct(productData: CreateProductDto): Promise<Product> {
    try {
      return await fetcher(buildUrl("/products"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });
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
      return await fetcher(buildUrl(`/products/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Delete product (admin/employee only) - DELETE /products/:id
  async deleteProduct(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/products/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
