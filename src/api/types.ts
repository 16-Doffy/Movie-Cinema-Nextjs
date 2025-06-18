// export interface User {
//   id: string;
//   username: string;
//   email: string;
//   fullName: string;
//   phoneNumber: string;
//   address: string;
//   dateOfBirth: string;
//   gender: boolean;
//   identityCard: string;
//   image?: string;
// //   roleId: number;
// // }    

// export interface Movie {
//   id: string;
//   title: string;
//   description: string;
//   duration: number;
//   releaseDate: string;
//   endDate: string;
//   posterUrl: string;
//   trailerUrl: string;
//   status: 'coming_soon' | 'now_showing' | 'ended';
//   rating: number;
//   genres: string[];
//   actors: string[];
// } RAT NHIEU FIELD KHONG CO TRONG DB

// export interface Seat {
//   id: string;
//   name: string;
//   type: SeatType;
//   status: 'available' | 'booked' | 'reserved';
//   price: number;
// } CHECK LAI XEM CO TRONG DB KHONG 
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
  startTime: Date;
  endTime: Date;
  movie: Movie;
  cinemaRoom: CinemaRoom;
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

export interface RegisterRequest extends Omit<User, 'id' | 'roleId'> {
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
