import { Armchair } from "lucide-react";

interface SeatLegendProps {
  prices: {
    normal: number;
    vip: number;
  };
}

export function SeatLegend({ prices }: SeatLegendProps) {
  return (
    <div className="flex flex-wrap justify-center gap-6 mb-8">
      <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-100/5">
        <div className="w-8 h-8 rounded-lg bg-gray-100 border border-gray-300 flex items-center justify-center">
          <Armchair className="w-4 h-4 text-gray-700" />
        </div>
        <div>
          <p className="text-sm">Normal Seat</p>
          <p className="text-xs text-muted-foreground">
            {prices.normal.toLocaleString()}đ
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-400/5">
        <div className="w-8 h-8 rounded-lg bg-yellow-400 border border-yellow-500 flex items-center justify-center">
          <Armchair className="w-4 h-4 text-white drop-shadow" />
        </div>
        <div>
          <p className="text-sm">VIP Seat</p>
          <p className="text-xs text-muted-foreground">
            {prices.vip.toLocaleString()}đ
          </p>
        </div>
      </div>
    </div>
  );
}