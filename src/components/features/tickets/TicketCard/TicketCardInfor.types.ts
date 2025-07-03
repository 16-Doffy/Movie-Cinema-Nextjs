// import { float } from "@zxing/library/esm/customTypings";

export type SeatType = 'standard' | 'vip' | 'couple';

export interface Ticket {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  price: number;
  seats: Array<{
    id: string;
    seat_row: string;
    seat_column: string;
  }>;
  status: 'active' | 'cancelled';
  ticketType?: string; 
  orderDetails?: any[];
}

export interface TicketCardProps {
  ticket: Ticket;
  onCancel?: (ticketId: string) => void;
  onPrint?: (ticketId: string) => void;
}


// phan` cua order history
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


export interface TicketCardClick { // ticket is replace with order
  ticket: OrderHistory;
  onClick?: (ticketId: string) => void;
}
