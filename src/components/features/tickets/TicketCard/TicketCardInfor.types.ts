export interface Ticket {
  id: string;
  movieTitle: string;
  showtime: string;
  purchaseDate: string;
  totalAmount: number;
  seats: Array<{
    id: string;
    seat_row: string;
    seat_column: string;
  }>;
  status: string;
  ticketType?: string;
  orderDetails?: any[];
}

export interface TicketCardProps {
  ticket: Ticket;
  onCancel?: (ticketId: string) => void;
  onPrint?: (ticketId: string) => void;
}

export interface TicketCardClick { // ticket is replace with order
  ticket: OrderHistory;
  onClick?: (ticketId: string) => void;
}

export interface OrderHistoryResponse {
  data: Order[];
  total: number;
  page: string;
  pageSize: number;
  totalPages: number;
}

export interface Order {
  id: number;
  order_date: string;
  total_prices: string;
  status: 'success' | 'pending' | 'failed'; // adjust as needed
  qr_code: string | null;
  user: User;
  promotion?: Promotion;

}

export interface User {
  id: string;
  username: string;
  email: string;
}
export interface Promotion {
  title: string;
}

export interface OrderHistory {
  id: number;
  date: string;
  startTime: string; 
  endTime: string;
  rawDate: string; // ISO date string
  price: number;
  score: number;
  status: 'pending' | 'success';
  promotion: string;
  movieName: string;
  exchangePoints: string;
}

export interface PointHistory {
  id: number;
  scoreChange: string;
  OrderTime: string; 
  rawDate: string; // ISO date string
  price: number;
  totalScore: number;
  status: 'pending' | 'success';
  promotion: string;
  exchangePoints: string;

}
export interface PointCardClick { 
  score: PointHistory;
  onClick?: (ticketId: string) => void;
}
