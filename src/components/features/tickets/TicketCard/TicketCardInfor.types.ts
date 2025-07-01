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