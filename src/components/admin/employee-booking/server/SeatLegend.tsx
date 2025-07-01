import { ChairIcon } from "../ChairIcon";

// Server Component - Static seat legend for SEO and performance
export function SeatLegend() {
  return (
    <div className="flex flex-wrap justify-center gap-6 text-sm">
      <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-full border border-green-500/30">
        <div className="relative">
          <ChairIcon
            className="w-6 h-6 text-emerald-500 drop-shadow-lg"
            fill="#10B981"
          />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
        </div>
        <span className="text-emerald-300 font-medium">
          Available
        </span>
      </div>
      <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-full border border-yellow-500/30">
        <div className="relative">
          <ChairIcon
            className="w-6 h-6 text-yellow-500 drop-shadow-lg"
            fill="#EAB308"
          />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-yellow-500 shadow-lg shadow-yellow-500/50" />
        </div>
        <span className="text-yellow-300 font-medium">
          Reserved/Held
        </span>
      </div>
      <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-red-500/10 to-red-600/10 rounded-full border border-red-500/30">
        <div className="relative">
          <ChairIcon
            className="w-6 h-6 text-red-500 drop-shadow-lg"
            fill="#DC2626"
          />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
        </div>
        <span className="text-red-300 font-medium">Occupied</span>
      </div>
      <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-full border border-orange-500/30">
        <div className="relative">
          <ChairIcon
            className="w-6 h-6 text-orange-500 drop-shadow-lg"
            fill="#F97316"
          />
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-orange-500 shadow-lg shadow-orange-500/50" />
        </div>
        <span className="text-orange-300 font-medium">
          Selected
        </span>
      </div>
    </div>
  );
} 