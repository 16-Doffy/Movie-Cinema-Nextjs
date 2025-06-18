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

export interface Ticket {
  id: string;
  bookingId: string;
  userId: string;
  movieId: string | number;
  movieTitle: string;
  theaterName: string;
  showtime: Date;
  seatNumber: string;
  price: number;
  barcode: string;
  qrCode: string;
  status: "valid" | "used" | "cancelled" | "expired";
  issuedAt: Date;
  validUntil: Date;
  memberName: string;
  memberEmail: string;
  membershipType: "basic" | "premium" | "vip";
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
  movieId?: string | number;
  theaterId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  membershipType?: User["membershipType"];
  searchTerm?: string;
}

export interface PrintTicketData {
  ticket: Ticket;
  movie: Movie;
  theater: Theater;
  user: User;
}

export interface Promotion {
  title: string;
  detail: string;
  discount_level: number;
  start_time: number | string;
  end_time: number | string;
  promotion_id: string;
}
