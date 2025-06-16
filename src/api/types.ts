export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  dateOfBirth: string;
  gender: boolean;
  identityCard: string;
  image?: string;
  roleId: number;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  duration: number;
  releaseDate: string;
  endDate: string;
  posterUrl: string;
  trailerUrl: string;
  status: 'coming_soon' | 'now_showing' | 'ended';
  rating: number;
  genres: string[];
  actors: string[];
}

export interface Seat {
  id: string;
  name: string;
  type: SeatType;
  status: 'available' | 'booked' | 'reserved';
  price: number;
}

export interface SeatType {
  id: string;
  name: string;
  basePrice: number;
}

export interface Promotion {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired';
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
}

export interface CinemaRoom {
  id: string;
  name: string;
  capacity: number;
  status: 'active' | 'maintenance' | 'inactive';
  seats: Seat[];
}

export interface Schedule {
  id: string;
  movieId: string;
  cinemaRoomId: string;
  startTime: string;
  endTime: string;
  price: number;
  status: 'available' | 'full' | 'cancelled';
}

export interface Ticket {
  id: string;
  userId: string;
  scheduleId: string;
  seatId: string;
  promotionId?: string;
  price: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  purchaseDate: string;
  qrCode: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest extends Omit<User, 'id' | 'roleId'> {
  password: string;
}