import { buildUrl, fetcher, handleApiError } from "../utils";
import { Schedule } from "../types";

export interface CreateScheduleDto {
  cinema_room_id: number;
  movie_id: number;
  id_Version: number;
  start_movie_time: string;
  end_movie_time: string;
}

export interface UpdateScheduleDto {
  cinema_room_id: number;
  movie_id: number;
  start_movie_time: string;
  end_movie_time: string;
}

export interface ScheduleFilters {
  page?: number;
  take?: number;
  movieName?: string;
  cinemaRoomName?: string;
  scheduleStartTime?: string;
  scheduleEndTime?: string;
  version_id?: number;
  is_deleted?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface SchedulePaginationResponse {
  data: Schedule[];
  pagination: {
    total: number;
    page: number;
    take: number;
    totalPages: number;
    activeCount: number;
    deletedCount: number;
  };
}

/**
 * API module để quản lý lịch chiếu phim
 */
export const schedulesApi = {
  /**
   * Lấy danh sách tất cả lịch chiếu cho user
   * @returns Danh sách lịch chiếu
   */
  getAllUser: async (): Promise<Schedule[]> => {
    try {
      return await fetcher(buildUrl("/schedules/user"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy danh sách lịch chiếu cho admin với phân trang và bộ lọc
   * @param filters Bộ lọc và phân trang
   * @returns Danh sách lịch chiếu với thông tin phân trang
   */
  getAll: async (filters: ScheduleFilters = {}): Promise<SchedulePaginationResponse> => {
    try {
      const queryParams = new URLSearchParams();
      
      // Add pagination params
      if (filters.page) queryParams.append('page', filters.page.toString());
      if (filters.take) queryParams.append('take', Math.min(filters.take, 100).toString());
      
      // Add filter params
      if (filters.movieName) queryParams.append('movieName', filters.movieName);
      if (filters.cinemaRoomName) queryParams.append('cinemaRoomName', filters.cinemaRoomName);
      if (filters.scheduleStartTime) queryParams.append('scheduleStartTime', filters.scheduleStartTime);
      if (filters.scheduleEndTime) queryParams.append('scheduleEndTime', filters.scheduleEndTime);
      if (filters.version_id) queryParams.append('version_id', filters.version_id.toString());
      if (filters.is_deleted !== undefined) queryParams.append('is_deleted', filters.is_deleted.toString());
      
      // Add sorting params
      if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);
      if (filters.sortOrder) queryParams.append('sortOrder', filters.sortOrder);
      
      const url = buildUrl(`/schedules/admin?${queryParams.toString()}`);
      return await fetcher(url, {}, { auth: true });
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
      return await fetcher(buildUrl(`/schedules/${id}`), {}, { auth: true });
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
      }, { auth: true });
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
      }, { auth: true });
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
      }, { auth: true });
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
      }, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Restore một lịch chiếu đã bị soft delete
   * @param id ID của lịch chiếu cần khôi phục
   * @returns Thông báo kết quả
   */
  restore: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(buildUrl(`/schedules/${id}/restore`), {
        method: "PATCH",
      }, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
