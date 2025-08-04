export interface SeatType {
  id: string;
  name: string;
  basePrice: number;
  description: string; // VD: VIP, VVIP, THUONG
  // THEM FIELD DESCRIPTION DE FIT VOI DB CHECK LAI NHE
}

export interface Seat {
  id: string;
  row: string;
  column: string;
}

export interface PromotionType {
  id: number;
  type: string;
}

export interface Promotion {
  id: number;
  title: string;
  detail: string;
  code: string;
  discount: number | string;
  start_time: string | null;
  end_time: string | null;
  exchange: number;
  is_active: boolean;
  promotion_type_id: number | null;
  promotionType: PromotionType | null;
}

export interface PromotionMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  activeCount: string;
  deletedCount: string;
}

export interface CinemaRoom {
  id: number;
  cinema_room_name: string;
  is_deleted: boolean;
  seats?: Seat[];
}

export interface Schedule {
  id: number;
  cinema_room_id: number;
  start_movie_time: Date;
  end_movie_time: Date;
  is_deleted: boolean;
  cinemaRoom: {
    id: number;
    name: string;
  };
  movie: {
    id: number;
    name: string;
  };
  version?: {
    id: number;
    name: string;
  } | null;
}

// export interface Schedule {
//   id: string;
//   movieId: string;
//   cinemaRoomId: string;
//   startTime: string;
//   endTime: string;
//   price: number;
//   status: 'available' | 'full' | 'cancelled';
// }

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest extends Omit<User, "id" | "roleId"> {
  password: string;
}

export interface Movie {
  id: number;
  name: string;
  content: string;
  director: string;
  duration: number;
  fromDate: Date;
  toDate: Date;
  productionCompany: string;
  thumbnail: string;
  banner: string;
  limitedAge: number;
  trailer: string;
  nation: string;
  isDeleted: boolean;
  // CO THE BO SUNG THEM FIELD
}

// export interface Ticket {
//   id: string;
//   userId: string;
//   scheduleId: string;
//   seatId: string;
//   promotionId?: string;
//   price: number;
//   status: 'pending' | 'confirmed' | 'cancelled';
//   purchaseDate: string;
//   qrCode: string;
// } TICKET SAO LAI CO SCHEDULEID, PROMOTIONID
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

export interface TicketType {
  id: number;
  name: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  membershipType?: "basic" | "premium" | "vip";
  role?: string;
  isActive?: boolean;
  createdAt: Date;
}

// Enhanced User Management Types
export interface UserManagement {
  id: string;
  email: string;
  username: string;
  fullName?: string;
  avatar?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  score?: number; // Member points
  roleId: number;
  role: {
    id: number;
    name: string;
    description?: string;
  };
  isActive: boolean;
  isDeleted: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions?: Permission[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Permission {
  id: number;
  name: string;
  description?: string;
  resource: string;
  action: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserFilters {
  search?: string;
  roleId?: number;
  isActive?: boolean;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: "email" | "fullName" | "score";
  sortOrder?: "asc" | "desc";
}

export interface UserManagementResponse {
  users: UserManagement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  roleId: number;
}

export interface UpdateUserRequest {
  email?: string;
  username?: string;
  fullName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  roleId?: number;
  isActive?: boolean;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  usersByRole: {
    roleId: number;
    roleName: string;
    count: number;
  }[];
  recentActivity: {
    id: string;
    username: string;
    action: string;
    timestamp: string;
  }[];
}

export interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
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
  theater: CinemaRoom;
  user: User;
}

export interface Theater {
  id: string;
  name: string;
  location: string;
  capacity: number;
  amenities: string[];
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

export interface Showtime {
  id: string;
  movieId: string | number;
  theaterId: string;
  startTime: Date;
  endTime: Date;
  price: number;
  availableSeats: number;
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
  cinemaRoom: {
    id: number;
    name: string;
  };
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
