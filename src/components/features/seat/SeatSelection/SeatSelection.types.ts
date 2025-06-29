export interface Seat {
  id: string;
  row: string;
  number: number;
  status: 'available' | 'selected' | 'occupied';
  type: 'standard' | 'vip' | 'couple';
  price: number;
}

export interface SeatSelectionProps {
  seats: Seat[];
  onSeatSelect: (seat: Seat) => void;
  selectedSeats: Seat[];
  isLoading?: boolean;
  error?: string;
} 