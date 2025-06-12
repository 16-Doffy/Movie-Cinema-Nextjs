export interface Ticket {
  id: string;
  movieTitle: string;
  showtime: string;
  seats: {
    row: string;
    number: number;
    type: string;
  }[];
  totalAmount: number;
  status: 'active' | 'used' | 'cancelled';
  purchaseDate: string;
}

export interface TicketListProps {
  tickets: Ticket[];
  onCancel: (ticketId: string) => void;
  onRefund: (ticketId: string) => void;
  isLoading?: boolean;
  error?: string;
} 