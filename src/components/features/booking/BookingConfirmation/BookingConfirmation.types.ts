export interface BookingDetails {
  bookingId: string;
  movieTitle: string;
  showtime: string;
  seats: {
    row: string;
    number: number;
    type: string;
  }[];
  totalAmount: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  purchaseDate: string;
}

export interface BookingConfirmationProps {
  booking: BookingDetails;
  onPrint: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
} 