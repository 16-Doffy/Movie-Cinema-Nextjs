import { buildUrl, fetcher, handleApiError } from "../utils";
import { Promotion } from "../../api/types";

interface PromotionQueryParams {
  page?: number;
  take?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  is_active?: boolean | null;
  endTime?: string | null;
  startTime?: string | null;
  promotion_type_id?: number | null;
  exchangeTo?: number | null;
  exchangeFrom?: number | null;
  exchange?: number | null;
}

interface PromotionResponse {
  data: Promotion[];
  total: number;
  page: number;
  take: number;
  totalPages: number;
}

/* API module để quản lý các khuyến mãi cho admin */
export const promotionsApi = {
  /**
   * Lấy danh sách tất cả khuyến mãi với phân trang và filters (Admin)
   * @param token - Access token để xác thực
   * @param params - Query parameters cho phân trang và filters
   * @returns Danh sách khuyến mãi với pagination info
   */
  getAll: async (
    token: string,
    params: PromotionQueryParams = {}
  ): Promise<PromotionResponse> => {
    try {
      const queryString = new URLSearchParams();

      if (params.page !== undefined)
        queryString.append("page", params.page.toString());
      if (params.take !== undefined)
        queryString.append("take", params.take.toString());
      if (params.search) queryString.append("search", params.search);
      if (params.sortBy) queryString.append("sortBy", params.sortBy);
      if (params.sortOrder) queryString.append("sortOrder", params.sortOrder);
      if (params.is_active !== null && params.is_active !== undefined) {
        queryString.append("is_active", params.is_active.toString());
      }
      if (params.endTime) queryString.append("endTime", params.endTime);
      if (params.startTime) queryString.append("startTime", params.startTime);
      if (
        params.promotion_type_id !== null &&
        params.promotion_type_id !== undefined
      ) {
        queryString.append(
          "promotion_type_id",
          params.promotion_type_id.toString()
        );
      }

      if (params.exchangeTo !== null && params.exchangeTo !== undefined) {
        queryString.append("exchangeTo", params.exchangeTo.toString());
      }
      if (params.exchangeFrom !== null && params.exchangeFrom !== undefined) {
        queryString.append("exchangeFrom", params.exchangeFrom.toString());
      }
      if (params.exchange !== null && params.exchange !== undefined) {
        queryString.append("exchange", params.exchange.toString());
      }

      const url = queryString.toString()
        ? `${buildUrl("/promotion/admin")}?${queryString.toString()}`
        : buildUrl("/promotion/admin");

      const response = await fetcher(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getById: async (id: string, token: string): Promise<Promotion> => {
    try {
      return await fetcher(buildUrl(`/promotion/${id}`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  create: async (
    data: Omit<Promotion, "id">,
    token: string
  ): Promise<Promotion> => {
    try {
      return await fetcher(buildUrl("/promotion"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  update: async (
    id: string,
    data: Partial<Promotion>,
    token: string
  ): Promise<Promotion> => {
    try {
      return await fetcher(buildUrl(`/promotion/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  delete: async (id: string, token: string): Promise<{ message: string }> => {
    try {
      return await fetcher(buildUrl(`/promotion/${id}/toggle-status`), {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Khôi phục promotion đã bị xóa (soft delete)
   * @param id - ID của promotion cần khôi phục
   * @param token - Access token để xác thực
   * @returns Response message
   */
  restore: async (id: string, token: string): Promise<{ message: string }> => {
    try {
      return await fetcher(buildUrl(`/promotion/${id}/toggle-status`), {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  validateCode: async (
    code: string,
    amount: number,
    token: string
  ): Promise<{
    valid: boolean;
    promotion?: Promotion;
    discountAmount: number;
    message: string;
  }> => {
    try {
      return await fetcher(buildUrl("/promotion/validate"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code, amount }),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getActive: async (token: string): Promise<Promotion[]> => {
    try {
      const result = await fetcher(buildUrl("/promotion/active"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      // Đảm bảo kết quả trả về là một mảng
      if (!result) {
        console.warn("API returned undefined or null for active promotions");
        return [];
      }
      
      if (!Array.isArray(result)) {
        console.error("API did not return an array for active promotions:", result);
        return [];
      }
      
      return result;
    } catch (error) {
      console.error("Error fetching active promotions:", error);
      handleApiError(error);
      return []; // Trả về mảng rỗng thay vì throw error
    }
  },

  getByStatus: async (status: string, token: string): Promise<Promotion[]> => {
    try {
      return await fetcher(buildUrl(`/promotion/status/${status}`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all promotions for users (no authentication required)
  getAllForUsers: async (): Promise<Promotion[]> => {
    try {
      const response = await fetcher(buildUrl("/promotion/user"));
      return Array.isArray(response) ? response : [];
    } catch (error) {
      console.warn("Failed to fetch promotions for users:", error);
      // Return empty array instead of throwing error
      return [];
    }
  },
};
