export interface SeatGridProps {
  seatRows: string[][];
  seatStatus: Record<string, "normal" | "vip" | "selected">;
  onSeatClick: (seat: string) => void;
}

export interface SeatItemProps {
  seat: string;
  isVip: boolean;
  onClick: () => void;
}