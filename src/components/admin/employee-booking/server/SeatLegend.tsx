import { SeatIcon } from "../SeatIcon";

interface SeatTypeData {
  id: string;
  seat_type_name: string;
  seat_type_price: string | number;
}

interface SeatLegendProps {
  seatTypes?: SeatTypeData[];
}

// Server Component - Static seat legend for SEO and performance
export function SeatLegend({ seatTypes = [] }: SeatLegendProps) {
  // Default seat types with pricing if none provided
  const defaultSeatTypes = [
    { id: "vip", seat_type_name: "VIP/Premium", seat_type_price: "120000" },
    { id: "child", seat_type_name: "Child", seat_type_price: "35000" },
    { id: "standard", seat_type_name: "Standard", seat_type_price: "45000" },
  ];

  const displaySeatTypes = seatTypes.length > 0 ? seatTypes : defaultSeatTypes;

  const getSeatTypeColor = (typeName: string) => {
    const name = typeName.toLowerCase();
    if (name.includes("vip")) {
      return "#f59e0b"; // amber-500 (VIP)
    }
    if (name.includes("couple") || name.includes("đôi")) {
      return "#a855f7"; // purple-500 (Couple)
    }
    if (name.includes("deluxe")) {
      return "#6b7280"; // gray-500 (Deluxe)
    }
    if (name.includes("child") || name.includes("kid")) {
      return "#ec4899"; // pink-500
    }
    return "#3b82f6"; // blue-500 (Standard)
  };

  return (
    <div className="space-y-6">
      {/* Seat Status Legend */}
      <div>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-full border border-green-500/30">
            <SeatIcon
              className="w-5 h-5 text-emerald-500 drop-shadow-sm"
              fill="#10B981"
            />
            <span className="text-emerald-500 font-medium">Available</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 rounded-full border border-blue-500/30">
            <SeatIcon
              className="w-5 h-5 text-blue-500 drop-shadow-sm"
              fill="#3B82F6"
            />
            <span className="text-blue-500 font-medium">Your Selection</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-amber-500/10 to-amber-600/10 rounded-full border border-amber-500/30">
            <SeatIcon
              className="w-5 h-5 text-amber-500 drop-shadow-sm"
              fill="#F59E0B"
            />
            <span className="text-amber-500 font-medium">Held by Others</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-500/10 to-red-600/10 rounded-full border border-red-500/30">
            <SeatIcon
              className="w-5 h-5 text-red-500 drop-shadow-sm"
              fill="#DC2626"
            />
            <span className="text-red-500 font-medium">Occupied</span>
          </div>
        </div>
      </div>

      {/* Seat Type Legend with Pricing */}
      <div>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          {displaySeatTypes.map((seatType) => {
            const color = getSeatTypeColor(seatType.seat_type_name);
            const price = parseInt(
              seatType.seat_type_price.toString()
            ).toLocaleString();

            return (
              <div
                key={seatType.id}
                className="flex items-center gap-3 px-3 py-2 bg-gradient-to-r from-gray-500/10 to-gray-600/10 rounded-full border border-gray-500/30"
              >
                <div
                  className="w-5 h-5 rounded-full shadow-lg border-2 border-white"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 4px 14px 0 ${color}30`,
                  }}
                />
                <div className="text-left">
                  <div className="text-gray-200 font-medium">
                    {seatType.seat_type_name}
                  </div>
                  <div className="text-gray-400 text-xs">{price} VND</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
