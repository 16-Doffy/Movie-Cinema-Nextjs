import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";
import { Schedule } from "../types";

export interface CreateScheduleDto {
  cinema_room_id: number;
  movie_id: number;
  id_Version?: number;
  start_movie_time: Date;
  end_movie_time: Date;
}

export interface UpdateScheduleDto {
  cinema_room_id?: number;
  movie_id?: number;
  start_movie_time?: Date;
  end_movie_time?: Date;
}

/**
 * API module để quản lý lịch chiếu phim
 */
export const schedulesApi = {
  /**
   * Lấy danh sách tất cả lịch chiếu
   * @returns Danh sách lịch chiếu
   */
  getAll: async (): Promise<Schedule[]> => {
    try {
      return await fetcher(buildUrl("/schedules"));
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
  getById: async (id: number): Promise<Schedule> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Tạo một lịch chiếu mới
   * @param data Thông tin lịch chiếu cần tạo
   * @returns Thông báo kết quả
   */
  create: async (data: CreateScheduleDto): Promise<{ message: string }> => {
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
   * @returns Thông báo kết quả
   */
  update: async (id: number, data: UpdateScheduleDto): Promise<{ message: string }> => {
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
   * Soft delete một lịch chiếu
   * @param id ID của lịch chiếu cần xóa
   * @returns Thông báo kết quả
   */
  softDelete: async (id: number): Promise<{ msg: string; schedule: Schedule }> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}/soft-delete`), {
        method: "PATCH",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Hard delete một lịch chiếu
   * @param id ID của lịch chiếu cần xóa
   * @returns Thông báo kết quả
   */
  delete: async (id: number): Promise<{ message: string }> => {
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
