export interface Ticket {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  totalAmount: number;
  seats: Array<{
    row: string;
    number: number;
    type: 'standard' | 'vip' | 'couple';
  }>;
  status: 'active' | 'cancelled' | 'refunded';
}

export interface TicketCardProps {
  ticket: Ticket;
  onCancel?: (ticketId: string) => void;
  onRefund?: (ticketId: string) => void;
  onPrint?: (ticketId: string) => void;
} 