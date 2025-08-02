export const USER_BOOKING_STEPS = [
  "movie",
  "seats", 
  "products",
  "promotion",
  "payment"
] as const;

export type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

export interface UserBookingMovie {
  id: number;
  name: string;
  thumbnail?: string;
  banner?: string;
  duration: number;
  nation?: string;
}

export interface UserBookingSchedule {
  id: number;
  start_movie_time: string;
  cinema_room_id: number;
  movie_id: number;
  price?: number;
  cinemaRoom?: {
    name: string;
  };
}

export interface UserBookingSeat {
  id: string;
  row: string;
  column: number;
  status: "available" | "reserved" | "occupied";
  seat_type: {
    id: number;
    seat_type_price: string;
  };
}

export interface UserBookingProduct {
  id: number;
  name: string;
  price: number;
  image?: string;
  description?: string;
  category?: string;
}

export interface UserBookingCartItem {
  id: string | number;
  name: string;
  price: number;
  quantity: number;
  type: "ticket" | "product";
  audience_type?: "adult" | "child";
  seat_type_id?: number;
  seat_type?: any;
} 