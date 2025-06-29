export interface Movie {
  id: number;
  name: string;
  duration: number;
  thumbnail: string;
}

export interface CinemaRoom {
  id: number;
  name: string;
}

export interface Schedule {
  show_date: string;
  movie: Movie;
  cinemaRoom: CinemaRoom;
}

export interface Seat {
  id: string;
  row: string;
  column: string;
}

export interface SeatType {
  id: number;
  name: string;
}

export interface TicketType {
  id: number;
  name: string;
}

export interface Ticket {
  id: string;
  movieTitle: string;
  theaterName: string;
  showtime: Date;
  seatNumber: string;
  status: "valid" | "used";
  issuedAt?: Date;
  validUntil: Date;
  seatType?: SeatType;
  ticketType?: TicketType;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  membershipType?: "basic" | "premium" | "vip";
  createdAt: Date;
}

export interface Booking {
  id: string;
  userId: string;
  movieId: string | number;
  showtime: Date;
  seats: string[];
  totalPrice: number;
  status: "confirmed" | "cancelled" | "pending";
  createdAt: Date;
}

export interface Theater {
  id: string;
  name: string;
  location: string;
  capacity: number;
  amenities: string[];
}

export interface Showtime {
  id: string;
  movieId: string | number;
  theaterId: string;
  startTime: Date;
  endTime: Date;
  price: number;
  availableSeats: number;
}

export interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "staff" | "manager";
  permissions: string[];
  createdAt: Date;
  lastLogin?: Date;
}

export interface TicketFilter {
  status?: Ticket["status"];
  dateFrom?: Date;
  dateTo?: Date;
  searchTerm?: string;
}

export interface PrintTicketData {
  ticket: Ticket;
  movie: Movie;
  theater: Theater;
  user: User;
}

export interface Promotion {
  id: number;
  title: string;
  detail: string;
  code: string;
  discount: number | string;
  start_time: number | string;
  end_time: number | string;
  exchange: number;
  is_active: boolean;
}

// Employee Booking Interfaces
export interface EmployeeBookingMovie {
  id: number;
  name: string;
  duration: number;
  thumbnail: string;
  description?: string;
  from_date: Date;
  to_date: Date;
}

export interface EmployeeBookingSchedule {
  id: number;
  start_movie_time: string;
  end_movie_time: string;
  is_deleted?: boolean;
  movie: EmployeeBookingMovie;
  cinema_room_id: number;
  version?: {
    id: number;
    name: string;
  };
}

export interface EmployeeBookingSeatType {
  id: number;
  seat_type_name: string;
  seat_type_price: string;
  seat_type_description?: string;
}

export interface EmployeeBookingSeat {
  id: string;
  row: string;
  column: string;
  status: "available" | "occupied" | "reserved";
  seat_type?: EmployeeBookingSeatType;
}

export interface EmployeeBookingProduct {
  id: number;
  name: string;
  price: string;
  category: string;
  type: string;
  discount?: number | null;
}

export interface EmployeeBookingSelectedSeat {
  id: string;
  row: string;
  column: string;
  audience_type: "adult" | "student" | "child";
  price: number;
  seat_type_id: number;
}

export interface EmployeeBookingCartItem {
  type: "ticket" | "product";
  id: string | number;
  name: string;
  quantity: number;
  price: number;
  audience_type?: "adult" | "student" | "child";
}
