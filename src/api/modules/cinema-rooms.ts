import { fetcher } from "@/lib/api/fetcher";

const BASE_URL = "https://benestjs-production.up.railway.app";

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

export interface BulkCreateSeatDto {
  seat_rows: number;
  seat_column: number;
  seat_type_id: number;
  cinema_room_id: string;
}

export interface CreateSeatDto {
  id: string;
  seat_row: string;
  seat_column: string;
  seat_type_id: number;
  cinema_room_id: string;
}

export interface UpdateSeatDto {
  seat_row?: string;
  seat_column?: string;
  seat_type_id?: number;
}

export const cinemaRoomsApi = {
  // Cinema Room CRUD
  getAll: async (): Promise<CinemaRoom[]> => {
    return fetcher(`${BASE_URL}/cinema-rooms`, {
      method: "GET",
    });
  },

  getById: async (id: number): Promise<CinemaRoom> => {
    return fetcher(`${BASE_URL}/cinema-rooms/${id}`, {
      method: "GET",
    });
  },

  create: async (data: CreateCinemaRoomDto): Promise<CinemaRoom> => {
    return fetcher(`${BASE_URL}/cinema-rooms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  update: async (
    id: number,
    data: UpdateCinemaRoomDto
  ): Promise<CinemaRoom> => {
    return fetcher(`${BASE_URL}/cinema-rooms/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  softDelete: async (id: number): Promise<void> => {
    return fetcher(`${BASE_URL}/cinema-rooms/${id}/soft-delete`, {
      method: "PATCH",
    });
  },

  hardDelete: async (id: number): Promise<void> => {
    return fetcher(`${BASE_URL}/cinema-rooms/${id}`, {
      method: "DELETE",
    });
  },
};

export const seatsApi = {
  // Seat CRUD
  getAll: async (): Promise<Seat[]> => {
    return fetcher(`${BASE_URL}/seat`, {
      method: "GET",
    });
  },

  getById: async (id: string): Promise<Seat> => {
    return fetcher(`${BASE_URL}/seat/${id}`, {
      method: "GET",
    });
  },

  getByRoom: async (roomId: string): Promise<Seat[]> => {
    return fetcher(`${BASE_URL}/seat/room/${roomId}`, {
      method: "GET",
    });
  },

  create: async (data: CreateSeatDto): Promise<Seat> => {
    return fetcher(`${BASE_URL}/seat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  createBulk: async (data: BulkCreateSeatDto): Promise<Seat[]> => {
    return fetcher(`${BASE_URL}/seat/bulk`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: UpdateSeatDto): Promise<Seat> => {
    return fetcher(`${BASE_URL}/seat/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  softDelete: async (id: string): Promise<void> => {
    return fetcher(`${BASE_URL}/seat/${id}`, {
      method: "PATCH",
    });
  },
};

export const seatTypesApi = {
  // We'll need to add this endpoint to backend, for now assuming it exists
  getAll: async (): Promise<SeatType[]> => {
    return fetcher(`${BASE_URL}/seat-types`, {
      method: "GET",
    });
  },
};
