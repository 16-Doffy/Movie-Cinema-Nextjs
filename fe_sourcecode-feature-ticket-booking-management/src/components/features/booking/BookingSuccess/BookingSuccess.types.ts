export interface BookingSuccessProps {
  ticket: {
    ticketId: string;
    movieName: string;
    showTime: string;
    theater: string;
    seats: string[];
    price: number;
  } | null;
  backHref?: string;
  homeHref?: string;
} 