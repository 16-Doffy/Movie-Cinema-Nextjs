import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";
import { CinemaRoom } from "../types";

/**
 * API module để quản lý phòng chiếu phim
 */
export const cinemaRoomsApi = {
  /**
   * Lấy danh sách tất cả phòng chiếu
   * @returns Danh sách phòng chiếu
   */
  getAll: async (): Promise<CinemaRoom[]> => {
    try {
      return await fetcher(buildUrl("/cinema-rooms"));
    } catch (error) {
      handleApiError(error);
      return []; // Return empty array instead of undefined
    }
  },

  /**
   * Lấy thông tin chi tiết của một phòng chiếu
   * @param id ID của phòng chiếu
   * @returns Thông tin phòng chiếu
   */
  getById: async (id: string): Promise<CinemaRoom | null> => {
    try {
      return await fetcher(buildUrl(`/cinema-rooms/${id}`));
    } catch (error) {
      handleApiError(error);
      return null;
    }
  },

  /**
   * Tạo một phòng chiếu mới
   * @param data Thông tin phòng chiếu cần tạo
   * @returns Thông tin phòng chiếu đã tạo
   */
  create: async (data: Omit<CinemaRoom, "id">): Promise<CinemaRoom | null> => {
    try {
      return await fetcher(buildUrl("/cinema-rooms"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      return null;
    }
  },

  /**
   * Cập nhật thông tin phòng chiếu
   * @param id ID của phòng chiếu cần cập nhật
   * @param data Thông tin cần cập nhật
   * @returns Thông tin phòng chiếu sau khi cập nhật
   */
  update: async (
    id: string,
    data: Partial<CinemaRoom>
  ): Promise<CinemaRoom | null> => {
    try {
      return await fetcher(buildUrl(`/cinema-rooms/${id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      return null;
    }
  },

  /**
   * Xóa một phòng chiếu
   * @param id ID của phòng chiếu cần xóa
   * @returns Thông báo kết quả
   */
  delete: async (id: string): Promise<{ message: string } | null> => {
    try {
      return await fetcher(buildUrl(`/cinema-rooms/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      return null;
    }
  },

  /**
   * Lấy sơ đồ ghế của phòng chiếu
   * @param id ID của phòng chiếu
   * @returns Thông tin sơ đồ ghế
   */
  getSeatMap: async (
    id: string
  ): Promise<{
    rows: number;
    columns: number;
    seats: Array<{
      id: string;
      row: number;
      column: number;
      name: string;
      type: string;
      status: "active" | "maintenance" | "inactive";
    }>;
  } | null> => {
    try {
      return await fetcher(buildUrl(`/cinema-rooms/${id}/seat-map`));
    } catch (error) {
      handleApiError(error);
      return null;
    }
  },
};
