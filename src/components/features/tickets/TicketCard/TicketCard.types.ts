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

// Define version for TicketHistory
export interface TicketCardSeat {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  version: string; 
  seat: string;
  price: number;
  status: string;
  score: number;
}

export interface TicketCardProps {
  ticketId: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  price: number;
  seat: TicketCardSeat; // Only one seat
  status: 'active' | 'cancelled';
  onCancel?: (ticketId: string) => void;
  onPrint?: (ticketId: string) => void;
}

export interface TicketCardClick {
  ticket: TicketCardSeat;
  onClick?: (ticketId: string) => void;
}