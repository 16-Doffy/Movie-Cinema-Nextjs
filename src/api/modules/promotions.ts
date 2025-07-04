import { buildUrl, fetcher, handleApiError } from "../utils";
import { Promotion } from "../../api/types";

/**
 * API module để quản lý các khuyến mãi
 */
export const promotionsApi = {
  /**
   * Lấy danh sách tất cả khuyến mãi
   * @param token - Access token để xác thực
   * @returns Danh sách khuyến mãi
   */
  getAll: async (token: string): Promise<Promotion[]> => {
    try {
      return await fetcher(buildUrl("/promotion"), {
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
   * Lấy thông tin chi tiết của một khuyến mãi
   * @param id ID của khuyến mãi
   * @param token - Access token để xác thực
   * @returns Thông tin khuyến mãi
   */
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

  /**
   * Tạo một khuyến mãi mới
   * @param data Thông tin khuyến mãi cần tạo (không bao gồm id)
   * @param token - Access token để xác thực
   * @returns Thông tin khuyến mãi đã tạo
   */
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

  /**
   * Cập nhật thông tin khuyến mãi
   * @param id ID của khuyến mãi cần cập nhật
   * @param data Thông tin cần cập nhật
   * @param token - Access token để xác thực
   * @returns Thông tin khuyến mãi sau khi cập nhật
   */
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

  /**
   * Xóa một khuyến mãi (soft delete)
   * @param id ID của khuyến mãi cần xóa
   * @param token - Access token để xác thực
   * @returns Thông báo kết quả
   */
  delete: async (id: string, token: string): Promise<{ message: string }> => {
    try {
      return await fetcher(buildUrl(`/promotion/${id}`), {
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
   * Kiểm tra tính hợp lệ của mã khuyến mãi
   * @param code Mã khuyến mãi cần kiểm tra
   * @param amount Số tiền áp dụng khuyến mãi
   * @param token - Access token để xác thực
   * @returns Kết quả kiểm tra và thông tin giảm giá
   */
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

  /**
   * Lấy danh sách khuyến mãi đang hoạt động
   * @param token - Access token để xác thực
   * @returns Danh sách khuyến mãi đang hoạt động
   */
  getActive: async (token: string): Promise<Promotion[]> => {
    try {
      return await fetcher(buildUrl("/promotion/active"), {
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
   * Lấy danh sách khuyến mãi theo trạng thái
   * @param status - Trạng thái khuyến mãi (active, inactive, expired)
   * @param token - Access token để xác thực
   * @returns Danh sách khuyến mãi theo trạng thái
   */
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
};
