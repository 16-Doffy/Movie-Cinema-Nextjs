import { buildUrl, fetcher, handleApiError } from "../utils";

export interface Product {
  id: number;
  name: string;
  price: string;
  category: string;
  type: "food" | "drink" | "combo";
  discount?: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductFilters {
  page?: number;
  take?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  category?: string;
  type?: "food" | "drink" | "combo";
  is_deleted?: boolean;
}

export interface CreateProductDto {
  name: string;
  price: string;
  category: string;
  type: "food" | "drink" | "combo";
  discount?: number; // Only applicable for combo products
  is_deleted?: boolean;
}

export interface UpdateProductDto {
  name?: string;
  price?: string;
  category?: string;
  type?: "food" | "drink" | "combo";
  discount?: number; // Only applicable for combo products
  is_deleted?: boolean;
}

export interface ProductsResponse {
  data: Product[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    activeCount?: number;
    deletedCount?: number;
  };
}

export const productsApi = {
  // Get all products for admin with pagination and filters
  getAllAdmin: async (
    filters: ProductFilters = {}
  ): Promise<ProductsResponse> => {
    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value.toString());
        }
      });

      const url = params.toString()
        ? `/products/admin?${params.toString()}`
        : "/products/admin";

      const data = await fetcher(buildUrl(url), {}, { auth: true });

      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
          activeCount: data?.meta?.activeCount || 0,
          deletedCount: data?.meta?.deletedCount || 0,
        },
      };
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all products for users (no pagination)
  getAllUser: async (): Promise<Product[]> => {
    try {
      const data = await fetcher(
        buildUrl("/products/user"),
        {},
        { auth: true }
      );
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("❌ Products fetch failed:", error);
      return []; // Return empty array on error instead of throwing
    }
  },

  // Get product by ID
  getById: async (id: number): Promise<Product> => {
    try {
      return await fetcher(buildUrl(`/products/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create new product
  create: async (data: CreateProductDto): Promise<Product> => {
    try {
      return await fetcher(
        buildUrl("/products"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update product
  update: async (id: number, data: UpdateProductDto): Promise<Product> => {
    try {
      return await fetcher(
        buildUrl(`/products/${id}`),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Hard delete product
  delete: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/products/${id}`),
        {
          method: "DELETE",
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete product
  softDelete: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/products/${id}/soft-delete`),
        {
          method: "PATCH",
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Restore soft deleted product
  restore: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/products/${id}/restore`),
        {
          method: "PATCH",
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getAllProducts: async (): Promise<Product[]> => {
    try {
      const data = await fetcher(
        buildUrl("/products/admin?take=10&is_deleted=false"),
        {},
        { auth: true }
      );
      return Array.isArray(data?.data) ? data.data : [];
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all products for user access (no admin required)
  getAllProductsForUser: async (): Promise<Product[]> => {
    try {
      const data = await fetcher(
        buildUrl("/products/user"),
        {},
        { auth: true }
      );
      return Array.isArray(data) ? data : [];
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
