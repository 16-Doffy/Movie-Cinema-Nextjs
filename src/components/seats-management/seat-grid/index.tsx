import { Armchair } from "lucide-react";
import { SeatGridProps, SeatItemProps } from "./type";

export function SeatItem({ seat, isVip, onClick }: SeatItemProps) {
  return (
    <div className="relative group">
      <button
        type="button"
        className={`
          w-10 h-10 rounded-lg font-semibold border transition-all
          flex items-center justify-center hover:scale-110
          ${isVip ? 
            'bg-yellow-400 text-white border-yellow-500 hover:bg-yellow-500' : 
            'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
          }
        `}
        onClick={onClick}
        title={`${isVip ? 'VIP' : 'Normal'} seat ${seat}`}
      >
        <Armchair className={`w-4 h-4 ${isVip ? 'drop-shadow' : ''}`} />
      </button>
      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs font-medium text-muted-foreground">
        {seat}
      </span>
    </div>
  );
}

export function SeatGrid({ seatRows, seatStatus, onSeatClick }: SeatGridProps) {
  return (
    <div className="mb-8 w-full max-w-4xl">
      {seatRows.map((row, rowIdx) => (
        <div 
          key={rowIdx} 
          className="flex justify-center items-center mb-8 gap-3 animate-fade-in-up"
          style={{ animationDelay: `${rowIdx * 0.1}s` }}
        >
          <span className="w-8 text-center text-sm font-medium text-muted-foreground">
            {String.fromCharCode(65 + rowIdx)}
          </span>
          {row.map((seat) => (
            <SeatItem
              key={seat}
              seat={seat}
              isVip={seatStatus[seat] === "vip"}
              onClick={() => onSeatClick(seat)}
            />
          ))}
          <span className="w-8 text-center text-sm font-medium text-muted-foreground">
            {String.fromCharCode(65 + rowIdx)}
          </span>
        </div>
      ))}
      
      <div className="flex justify-center gap-3 mt-12">
        <span className="w-8" />
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="w-10 text-center text-sm font-medium text-muted-foreground">
            {i + 1}
          </span>
        ))}
        <span className="w-8" />
      </div>
    </div>
  );
}