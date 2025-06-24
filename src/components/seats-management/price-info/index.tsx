import { PriceInfoProps } from "./type";

export function PriceInfo({ price, totalSeats, availableSeats }: PriceInfoProps) {
  const occupancyRate = Math.round(((totalSeats - availableSeats) / totalSeats) * 100);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-sm font-medium mb-1">Normal Seat</p>
          <p className="text-lg font-bold text-gradient">
            {price.normal.toLocaleString()}đ
          </p>
        </div>
        <div className="p-4 rounded-lg bg-yellow-400/5 border border-yellow-400/10">
          <p className="text-sm font-medium mb-1">VIP Seat</p>
          <p className="text-lg font-bold text-gradient">
            {price.vip.toLocaleString()}đ
          </p>
        </div>
      </div>
      <div className="p-4 rounded-lg bg-primary/10 animate-pulse-slow">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-medium">Room Occupancy</p>
          <p className="text-lg font-bold">{occupancyRate}%</p>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${occupancyRate}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}