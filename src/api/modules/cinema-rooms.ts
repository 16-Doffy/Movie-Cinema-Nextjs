import { buildUrl, fetcher, handleApiError } from "../utils";

export interface CinemaRoom {
  id: number;
  cinema_room_name: string;
  is_deleted: boolean;
  seats?: Seat[];
}

export interface Seat {
  id: string;
  seat_row: string;
  seat_column: string;
  is_deleted: boolean;
  seatType: SeatType;
  cinemaRoom: CinemaRoom;
}

export interface SeatType {
  id: number;
  seat_type_name: string;
  seat_type_price: number;
  seat_type_description?: string;
}

export interface CreateCinemaRoomDto {
  cinema_room_name: string;
}

export interface UpdateCinemaRoomDto {
  cinema_room_name?: string;
}

export interface CinemaRoomFilters {
  page?: number;
  take?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  is_deleted?: boolean;
}

export interface CinemaRoomPaginationResponse {
  data: CinemaRoom[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    activeCount: number;
    deletedCount: number;
  };
}

export interface SeatSectionDto {
  seat_type_id: number;
  seat_rows?: number;
  seat_ids?: string[];
}

export interface BulkCreateSeatDto {
  seat_column: number;
  sections: SeatSectionDto[];
  cinema_room_id: string;
}

export interface UpdateSeatDto {
  seat_row?: string;
  seat_column?: string;
  seat_type_id?: number;
}

export interface BulkSeatOperationDto {
  seat_ids: string[];
  updates: {
    seat_row?: string;
    seat_column?: string;
    seat_type_id?: string;
    cinema_room_id?: string;
  };
}

export interface BulkSeatIdsDto {
  room_id: string;
  seat_ids: string[];
}

export const cinemaRoomsApi = {
  /**
   * Lấy danh sách cinema rooms cho user (public)
   * @returns Danh sách cinema rooms
   */
  getAllUser: async (): Promise<CinemaRoom[]> => {
    try {
      return await fetcher(buildUrl("/cinema-rooms/user"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy danh sách cinema rooms cho admin với phân trang và bộ lọc
   * @param filters Bộ lọc và phân trang
   * @returns Danh sách cinema rooms với thông tin phân trang
   */
  getAll: async (
    filters: CinemaRoomFilters = {}
  ): Promise<CinemaRoomPaginationResponse> => {
    try {
      const queryParams = new URLSearchParams();

      // Add pagination params
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.take)
        queryParams.append("take", Math.min(filters.take, 100).toString());

      // Add filter params
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);
      if (filters.sortOrder) queryParams.append("sortOrder", filters.sortOrder);
      if (filters.is_deleted !== undefined) queryParams.append("is_deleted", filters.is_deleted.toString());

      const url = buildUrl(`/cinema-rooms/admin?${queryParams.toString()}`);
      return await fetcher(url, {}, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết của một cinema room
   * @param id ID của cinema room
   * @returns Thông tin cinema room
   */
  getById: async (id: number): Promise<CinemaRoom> => {
    try {
      return await fetcher(buildUrl(`/cinema-rooms/${id}`), {}, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Tạo một cinema room mới
   * @param data Thông tin cinema room cần tạo
   * @returns Cinema room đã tạo
   */
  create: async (data: CreateCinemaRoomDto): Promise<CinemaRoom> => {
    try {
      return await fetcher(
        buildUrl("/cinema-rooms"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Cập nhật thông tin cinema room
   * @param id ID của cinema room cần cập nhật
   * @param data Thông tin cần cập nhật
   * @returns Cinema room đã cập nhật
   */
  update: async (
    id: number,
    data: UpdateCinemaRoomDto
  ): Promise<CinemaRoom> => {
    try {
      return await fetcher(
        buildUrl(`/cinema-rooms/${id}`),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Soft delete một cinema room
   * @param id ID của cinema room cần xóa
   * @returns Thông báo kết quả
   */
  softDelete: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/cinema-rooms/${id}/soft-delete`),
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

  /**
   * Restore một cinema room đã bị soft delete
   * @param id ID của cinema room cần khôi phục
   * @returns Thông báo kết quả
   */
  restore: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/cinema-rooms/${id}/restore`),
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

  /**
   * Hard delete một cinema room (xóa vĩnh viễn)
   * @param id ID của cinema room cần xóa
   * @returns Thông báo kết quả
   */
  hardDelete: async (id: number): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/cinema-rooms/${id}/hard`),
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
};

export const seatsApi = {
  // Seat CRUD
  getAll: async (): Promise<Seat[]> => {
    try {
      return await fetcher(buildUrl("/seat"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getUser: async (): Promise<Seat[]> => {
    try {
      return await fetcher(buildUrl("/seat/user"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getById: async (id: string): Promise<Seat> => {
    try {
      return await fetcher(buildUrl(`/seat/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getByRoomId: async (roomId: number): Promise<Seat[]> => {
  try {
    return await fetcher(buildUrl(`/seat/room/${roomId}`));
  } catch (error) {
    handleApiError(error);
    throw error;
  }
},

  createBulk: async (data: BulkCreateSeatDto): Promise<Seat[]> => {
    try {
      return await fetcher(
        buildUrl("/seat/bulk"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  update: async (id: string, data: UpdateSeatDto): Promise<Seat> => {
    try {
      return await fetcher(
        buildUrl(`/seat/${id}`),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  softDelete: async (id: string): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl(`/seat/${id}/toggle-status`),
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

  // New bulk operations
  bulkUpdate: async (data: BulkSeatOperationDto): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl("/seat/bulk-update"),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  bulkDelete: async (data: BulkSeatIdsDto): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl("/seat/bulk-delete"),
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  bulkRestore: async (data: BulkSeatIdsDto): Promise<{ message: string }> => {
    try {
      return await fetcher(
        buildUrl("/seat/bulk-restore"),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};

export const seatTypesApi = {
  getAll: async (): Promise<SeatType[]> => {
    try {
      return await fetcher(buildUrl("/seat-types"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
