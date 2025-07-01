// import { float } from "@zxing/library/esm/customTypings";

export type SeatType = 'standard' | 'vip' | 'couple';

export interface Ticket {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  price: number;
  seats: Array<{
    row: string;
    number: number;
    type: SeatType;
  }>;
  status: 'active' | 'cancelled';
  score: number;
}

// Define version for TicketHistory OLD pending to see if needed
// export interface TicketCardSeat {
//   id: string;
//   movieTitle: string;
//   showtime: string;
//   purchaseDate: string;
//   version: string; 
//   seat: string;
//   price: number;
//   status: string;
//   score: number;
// }

export interface OrderHistory {
  id: number;
  date: string; 
  // rawDate: string; // ISO date string
  price: number;
  status: 'pending' | 'success';
  promotion?: string;
  movieName: string;
  score: number;
}


// export interface TicketCardProps {
//   ticketId: string;
//   movieTitle: string;
//   showtime: string;
//   purchaseDate: string;
//   price: number;
//   seat: TicketCardSeat; // Only one seat
//   status: 'active' | 'cancelled';
//   onCancel?: (ticketId: string) => void;
//   onPrint?: (ticketId: string) => void;
// }

export interface TicketCardClick { // ticket is replace with order
  ticket: OrderHistory;
  onClick?: (ticketId: string) => void;
}