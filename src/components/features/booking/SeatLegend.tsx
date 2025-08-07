// Beautiful seat SVG icon, accepts color props
function SeatIcon({ color, selected, ...props }: { color: string; selected?: boolean; [key: string]: any }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-200 ${selected ? 'scale-110 drop-shadow-lg' : ''}`}
      style={{ filter: selected ? 'brightness(1.2)' : undefined }}
      {...props}
    >
      <rect x="6" y="12" width="20" height="10" rx="4" fill={color} />
      <rect x="8" y="22" width="4" height="6" rx="2" fill={color} />
      <rect x="20" y="22" width="4" height="6" rx="2" fill={color} />
      <rect x="10" y="6" width="12" height="8" rx="4" fill={color} opacity="0.7" />
      <rect x="14" y="2" width="4" height="6" rx="2" fill={color} opacity="0.5" />
      <rect x="0" y="0" width="32" height="32" rx="8" fill="transparent" />
    </svg>
  );
}

interface SeatTypeData {
  id: string;
  seat_type_name: string;
  seat_type_price: string | number;
}

interface SeatLegendProps {
  seatTypes?: SeatTypeData[];
}

// English Seat Legend for User Booking
export function SeatLegend({ seatTypes = [] }: SeatLegendProps) {
  // Default seat types with pricing if none provided
  const defaultSeatTypes = [
    { id: "vip", seat_type_name: "VIP/Premium", seat_type_price: "120000" },
    { id: "child", seat_type_name: "Child", seat_type_price: "35000" },
    { id: "standard", seat_type_name: "Standard", seat_type_price: "45000" }
  ];

  const displaySeatTypes = seatTypes.length > 0 ? seatTypes : defaultSeatTypes;

  const getSeatTypeColor = (typeName: string) => {
    const name = typeName.toLowerCase();
    if (name.includes("vip") || name.includes("premium")) {
      return "#8b5cf6"; // purple-500
    }
    if (name.includes("couple") || name.includes("đôi") || name.includes("double")) {
      return "#f59e0b"; // orange-500 for couple seats
    }
    if (name.includes("child") || name.includes("kid") || name.includes("trẻ em")) {
      return "#ec4899"; // pink-500
    }
    return "#22c55e"; // green-500 (standard)
  };

  return (
    <div className="mb-6 space-y-4">
      {/* Seat Status */}
      <div className="bg-gray-800/80 rounded-xl px-6 py-4 shadow-lg">
        <h3 className="text-sm font-medium text-gray-300 mb-3 text-center">Seat Status</h3>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <SeatIcon color="#22c55e" />
            <span className="text-gray-200">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <SeatIcon color="#2563eb" />
            <span className="text-gray-200">Your Selection</span>
          </div>
          <div className="flex items-center gap-2">
            <SeatIcon color="#3b82f6" />
            <span className="text-gray-200">Your Pending Order</span>
          </div>
          <div className="flex items-center gap-2">
            <SeatIcon color="#d97706" />
            <span className="text-gray-200">Held by Others</span>
          </div>
          <div className="flex items-center gap-2">
            <SeatIcon color="#ef4444" />
            <span className="text-gray-200">Sold</span>
          </div>
        </div>
      </div>

      {/* Seat Types with Pricing */}
      <div className="bg-gray-800/80 rounded-xl px-6 py-4 shadow-lg">
        <h3 className="text-sm font-medium text-gray-300 mb-3 text-center">Seat Types</h3>
        <div className="flex flex-wrap justify-center gap-4 text-sm">
          {displaySeatTypes.map((seatType) => {
            const color = getSeatTypeColor(seatType.seat_type_name);
            const price = parseInt(seatType.seat_type_price.toString()).toLocaleString();
            
            return (
              <div key={seatType.id} className="flex items-center gap-2">
                <div 
                  className="w-5 h-5 rounded-full shadow-lg border-2 border-white"
                  style={{ backgroundColor: color, boxShadow: `0 4px 14px 0 ${color}30` }}
                />
                <div className="text-left">
                  <div className="text-gray-200 font-medium">{seatType.seat_type_name}</div>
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