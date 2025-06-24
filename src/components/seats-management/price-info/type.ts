export interface PriceInfoProps {
  price: {
    normal: number;
    vip: number;
  };
  totalSeats: number;
  availableSeats: number;
}