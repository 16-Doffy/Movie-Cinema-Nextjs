export interface Movie {
  id: string | number;
  title: string;
  posterUrl: string;
  rating?: string;
  genre?: string;
  duration?: string;
  description?: string;
  releaseDate?: string;
  director?: string;
  cast?: string[];
  trailerUrl?: string;
  isComingSoon?: boolean;
  isFeatured?: boolean;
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

// New types for admin functionality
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
