import { buildUrl, fetcher, handleApiError } from "../utils";


// Based on backend entities and controllers
export interface SeatType {
  id: number;
  seat_type_name: string;
  seat_type_price: string;
  is_deleted?: boolean;
}

export interface Seat {
  id: string;
  seat_row: string;
  seat_column: string;
  seatType?: SeatType;
  cinema_room_id?: number;
  is_deleted?: boolean;
}

export interface ScheduleSeat {
  id: string;
  status: number; // 1: available, 2: reserved, 3: occupied
  seat: Seat;
  schedule?: any;
}

export interface CreateSeatDto {
  seat_row: string;
  seat_column: string;
  cinema_room_id: number;
  seat_type_id: number;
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
  cinema_room_id?: number;
  seat_type_id?: number;
}

export interface CreateSeatTypeDto {
  seat_type_name: string;
  seat_type_price: string;
}

export interface UpdateSeatTypeDto {
  seat_type_name?: string;
  seat_type_price?: string;
}

export const seatsApi = {
  // Get seats for a specific schedule - GET /scheduleseat/:id
  async getScheduleSeats(scheduleId: number): Promise<ScheduleSeat[]> {
    try {
      return await fetcher(buildUrl(`/scheduleseat/${scheduleId}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all seat types - GET /seat-types
  async getSeatTypes(): Promise<SeatType[]> {
    try {
      return await fetcher(buildUrl("/seat-types"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get seat type by ID - GET /seat-types/:id
  async getSeatTypeById(id: string): Promise<SeatType> {
    try {
      return await fetcher(buildUrl(`/seat-types/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create seat type (admin only) - POST /seat-types
  async createSeatType(seatTypeData: CreateSeatTypeDto): Promise<SeatType> {
    try {
      return await fetcher(buildUrl("/seat-types"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(seatTypeData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update seat type (admin only) - PUT /seat-types/:id
  async updateSeatType(id: string, seatTypeData: UpdateSeatTypeDto): Promise<SeatType> {
    try {
      return await fetcher(buildUrl(`/seat-types/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(seatTypeData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Delete seat type (admin only) - DELETE /seat-types/:id
  async deleteSeatType(id: string): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/seat-types/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all seats - GET /seat
  async getAllSeats(): Promise<Seat[]> {
    try {
      return await fetcher(buildUrl("/seat"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get seat by ID - GET /seat/:id
  async getSeatById(id: string): Promise<Seat> {
    try {
      return await fetcher(buildUrl(`/seat/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get seats by room ID - GET /seat/room/:roomId
  async getSeatsByRoom(roomId: string): Promise<Seat[]> {
    try {
      return await fetcher(buildUrl(`/seat/room/${roomId}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create seat (admin only) - POST /seat
  async createSeat(seatData: CreateSeatDto): Promise<Seat> {
    try {
      return await fetcher(buildUrl("/seat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(seatData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create seats in bulk (admin only) - POST /seat/bulk
  async createSeatsBulk(bulkData: BulkCreateSeatDto): Promise<Seat[]> {
    try {
      return await fetcher(buildUrl("/seat/bulk"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bulkData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update seat (admin only) - PUT /seat/:id
  async updateSeat(id: string, seatData: UpdateSeatDto): Promise<Seat> {
    try {
      return await fetcher(buildUrl(`/seat/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(seatData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update seat status (admin only) - PUT /seat/:id/status
  async updateSeatStatus(id: string): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/seat/${id}/status`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete seat (admin only) - PATCH /seat/:id
  async deleteSeat(id: string): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/seat/${id}`), {
        method: "PATCH",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
}; 