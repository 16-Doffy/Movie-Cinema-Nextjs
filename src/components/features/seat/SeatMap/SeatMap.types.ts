export interface Seat {
  id: string;
  row: string;
  number: number;
  status: 'available' | 'selected' | 'occupied';
  type: 'standard' | 'vip' | 'couple';
  price: number;
}

export interface SeatMapProps {
  seats?: Seat[];
  onSeatSelect?: (seat: Seat) => void;
  selectedSeats?: Seat[];
  isLoading?: boolean;
  error?: string;
  // New props for integrated seat selection
  onSeatsChange?: (selectedSeats: string[]) => void;
  initialSelectedSeats?: string[];
  showLegend?: boolean;
  showSummary?: boolean;
  className?: string;
}

export type SeatType = "standard" | "vip" | "couple" | null;

export interface SeatSelectionData {
  selectedSeats: string[];
  total: number;
} 