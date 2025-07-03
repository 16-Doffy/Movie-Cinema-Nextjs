import { buildUrl, fetcher, handleApiError } from "../utils";
import { Promotion } from "../types";

/**
 * API module để quản lý các khuyến mãi
 */
export const promotionsApi = {
  /**
   * Lấy danh sách tất cả khuyến mãi
   * @returns Danh sách khuyến mãi
   */
  getAll: async (): Promise<Promotion[] | undefined> => {
    try {
      return await fetcher(buildUrl("/promotions"));
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  /**
   * Lấy thông tin chi tiết của một khuyến mãi
   * @param id ID của khuyến mãi
   * @returns Thông tin khuyến mãi
   */
  getById: async (id: string): Promise<Promotion | undefined> => {
    try {
      return await fetcher(buildUrl(`/promotions/${id}`));
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  /**
   * Tạo một khuyến mãi mới
   * @param data Thông tin khuyến mãi cần tạo
   * @returns Thông tin khuyến mãi đã tạo
   */
  create: async (
    data: Omit<Promotion, "id">
  ): Promise<Promotion | undefined> => {
    try {
      return await fetcher(buildUrl("/promotions"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  /**
   * Cập nhật thông tin khuyến mãi
   * @param id ID của khuyến mãi cần cập nhật
   * @param data Thông tin cần cập nhật
   * @returns Thông tin khuyến mãi sau khi cập nhật
   */
  update: async (
    id: string,
    data: Partial<Promotion>
  ): Promise<Promotion | undefined> => {
    try {
      return await fetcher(buildUrl(`/promotions/${id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  /**
   * Xóa một khuyến mãi
   * @param id ID của khuyến mãi cần xóa
   * @returns Thông báo kết quả
   */
  delete: async (id: string): Promise<{ message: string } | undefined> => {
    try {
      return await fetcher(buildUrl(`/promotions/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  /**
   * Kiểm tra tính hợp lệ của mã khuyến mãi
   * @param code Mã khuyến mãi cần kiểm tra
   * @param amount Số tiền áp dụng khuyến mãi
   * @returns Kết quả kiểm tra và thông tin giảm giá
   */
  validateCode: async (
    code: string,
    amount: number
  ): Promise<
    | {
        valid: boolean;
        promotion?: Promotion;
        discountAmount: number;
        message: string;
      }
    | undefined
  > => {
    try {
      return await fetcher(buildUrl("/promotions/validate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, amount }),
      });
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },
};
