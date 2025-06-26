import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";
import { Schedule } from "../types";

/**
 * API module để quản lý lịch chiếu phim
 */
export const schedulesApi = {
  /**
   * Lấy danh sách tất cả lịch chiếu
   * @param params Tham số lọc (movieId, date, cinemaRoomId)
   * @returns Danh sách lịch chiếu
   */
  getAll: async (params?: {
    movieId?: string;
    date?: string;
    cinemaRoomId?: string;
  }): Promise<Schedule[]> => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) queryParams.append(key, value);
        });
      }
      return await fetcher(buildUrl(`/schedules?${queryParams}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết của một lịch chiếu
   * @param id ID của lịch chiếu
   * @returns Thông tin lịch chiếu
   */
  getById: async (id: string): Promise<Schedule> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy danh sách ghế có sẵn cho một lịch chiếu
   * @param scheduleId ID của lịch chiếu
   * @returns Danh sách thông tin ghế
   */
  getAvailableSeats: async (
    scheduleId: string
  ): Promise<
    {
      seatId: string;
      name: string;
      type: string;
      price: number;
      status: "available" | "booked" | "reserved";
    }[]
  > => {
    try {
      return await fetcher(buildUrl(`/schedules/${scheduleId}/seats`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Tạo một lịch chiếu mới
   * @param data Thông tin lịch chiếu cần tạo
   * @returns Thông tin lịch chiếu đã tạo
   */
  create: async (data: Omit<Schedule, "id">): Promise<Schedule> => {
    try {
      return await fetcher(buildUrl("/schedules"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Cập nhật thông tin lịch chiếu
   * @param id ID của lịch chiếu cần cập nhật
   * @param data Thông tin cần cập nhật
   * @returns Thông tin lịch chiếu sau khi cập nhật
   */
  update: async (id: string, data: Partial<Schedule>): Promise<Schedule> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Xóa một lịch chiếu
   * @param id ID của lịch chiếu cần xóa
   * @returns Thông báo kết quả
   */
  delete: async (id: string): Promise<{ message: string }> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
