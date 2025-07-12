import { Card } from "@/components/ui/card";
import { Ticket } from "lucide-react";
import { SeatIcon } from "./SeatIcon";
import { SeatLegend } from "./server/SeatLegend";
import type {
  EmployeeBookingSeat,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
} from "@/api/types";

interface SeatSelectionProps {
  seats: EmployeeBookingSeat[];
  selectedSeats: EmployeeBookingSelectedSeat[];
  heldSeats: string[];
  userHeldSeats?: string[]; // Seats held by the current user
  cart: EmployeeBookingCartItem[];
  onSeatClick: (seat: EmployeeBookingSeat) => void;
  onAddToCart: () => void;
  onBack: () => void;
  onNext: () => void;
}

// Enhanced seat type styling with distinct visual indicators
const getSeatTypeStyle = (seatType?: any) => {
  if (!seatType)
    return {
      baseColor: "text-gray-500",
      baseFill: "#6B7280",
      borderColor: "border-gray-400",
      bgGradient: "from-gray-500/10 to-gray-600/10",
      typeName: "Standard",
      price: "45,000",
    };

  const typeName = seatType.seat_type_name?.toLowerCase() || "";
  const price = parseInt(seatType.seat_type_price || "45000").toLocaleString();

  // VIP seats - Purple/Gold theme
  if (typeName.includes("vip") || typeName.includes("premium")) {
    return {
      baseColor: "text-purple-500",
      baseFill: "#8B5CF6",
      borderColor: "border-purple-400",
      bgGradient: "from-purple-500/10 to-purple-600/10",
      typeName: seatType.seat_type_name,
      price,
    };
  }

  // Child seats - Pink/Light theme
  if (typeName.includes("child") || typeName.includes("kid")) {
    return {
      baseColor: "text-pink-500",
      baseFill: "#EC4899",
      borderColor: "border-pink-400",
      bgGradient: "from-pink-500/10 to-pink-600/10",
      typeName: seatType.seat_type_name,
      price,
    };
  }

  // Standard/Adult seats - Teal theme
  return {
    baseColor: "text-teal-500",
    baseFill: "#14B8A6",
    borderColor: "border-teal-400",
    bgGradient: "from-teal-500/10 to-teal-600/10",
    typeName: seatType.seat_type_name,
    price,
  };
};

export const SeatSelection = ({
  seats,
  selectedSeats,
  heldSeats,
  userHeldSeats = [],
  onSeatClick,
}: SeatSelectionProps) => {
  const renderSeat = (seat: EmployeeBookingSeat) => {
    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    const seatStatus = seat.status;
    const isDisabled = seatStatus == "occupied";
    const isHeldByUser = userHeldSeats.includes(seat.id);
    // Updated to check both Redis holds and database status 2 (reserved)
    const isHeldByOther =
      (heldSeats.includes(seat.id) && !isHeldByUser) ||
      seat.status === "reserved";

    const seatTypeStyle = getSeatTypeStyle(seat.seat_type);

    // Seat color represents STATUS
    let iconColor = "text-emerald-500"; // Available (default)
    let fillColor = "#10B981";

    // Status-based styling for main seat
    if (seatStatus === "occupied") {
      iconColor = "text-red-500"; // Red for occupied
      fillColor = "#DC2626";
    } else if (isHeldByOther) {
      iconColor = "text-amber-600"; // Amber for seats held by others
      fillColor = "#D97706";
    } else if (isSelected || isHeldByUser) {
      // Both selected and user-held seats should appear as selected (blue)
      iconColor = "text-blue-500"; // Blue for user's selection (both held and selected)
      fillColor = "#3B82F6";
    }

    // Determine cursor and interaction state
    // Any seat with blue line (selected or user-held) should be interactive
    const hasBlueLineIndicator = isSelected || isHeldByUser;
    const isInteractable = hasBlueLineIndicator || (!isDisabled && !isHeldByOther);

    return (
      <button
        key={seat.id}
        onClick={() => onSeatClick(seat)}
        disabled={!isInteractable}
        className={`relative transition-all duration-300 ${
          isInteractable ? "hover:scale-110" : "cursor-not-allowed opacity-75"
        } p-1 group`}
        aria-label={`Seat ${seat.row}${seat.column} - ${seatTypeStyle.typeName} - ${seatTypeStyle.price} VND`}
        title={`${seat.row}${seat.column} - ${seatTypeStyle.typeName} (${
          seatTypeStyle.price
        } VND)${
          isHeldByOther
            ? " - Held by another user"
            : isHeldByUser
            ? " - Held by you (click to release)"
            : isSelected
            ? " - Selected (click to deselect)"
            : ""
        }`}
      >
        <SeatIcon
          className={`w-8 h-8 ${iconColor} drop-shadow-sm transition-all duration-300`}
          fill={fillColor}
        />

        {/* Small circle represents SEAT TYPE */}
        <div
          className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-800`}
          style={{ backgroundColor: seatTypeStyle.baseFill }}
        />

        {/* Enhanced visual indicator for user-held seats */}
        {isHeldByUser && !isSelected && (
          <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-gray-800 animate-pulse" />
        )}

        {/* Simple blue line below selected seats */}
        {(isSelected || isHeldByUser) && (
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50" />
        )}

        {/* Price tooltip on hover */}
        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
          {seatTypeStyle.price} VND
        </div>
      </button>
    );
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <div className="mb-6">
        <h2 className="text-xl font-bold flex items-center gap-3 text-white">
          <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          Select Seats
        </h2>
      </div>

      {/* Enhanced Screen and Legend */}
      <div className="mb-10">
        <div className="relative h-20 mb-8">
          <div className="absolute inset-x-0 top-1/2 h-16 w-full bg-gradient-to-t from-red-900/15 to-transparent blur-xl"></div>
          <div className="absolute inset-x-0 top-0 h-20 w-full border-b-4 border-red-500/30 rounded-b-[50%] bg-gradient-to-b from-red-900/10 to-transparent"></div>
          <p className="absolute inset-x-0 top-1/2 text-center text-base font-medium text-gray-300 tracking-[0.2em]">
            SCREEN
          </p>
        </div>

        {/* Seat Legend */}
        <SeatLegend
          seatTypes={Array.from(
            new Set(
              seats
                .map((seat) => seat.seat_type?.seat_type_name)
                .filter(Boolean)
            )
          ).map((typeName) => {
            const seatWithType = seats.find(
              (seat) => seat.seat_type?.seat_type_name === typeName
            );
            return {
              id: (
                seatWithType?.seat_type?.id ||
                typeName ||
                "unknown"
              ).toString(),
              seat_type_name:
                seatWithType?.seat_type?.seat_type_name ||
                typeName ||
                "Standard",
              seat_type_price:
                seatWithType?.seat_type?.seat_type_price || "45000",
            };
          })}
        />
      </div>

      {/* Seat Map */}
      <div className="mb-6">
        {seats.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">Loading seats...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 max-w-none">
            {Object.entries(
              seats.reduce((acc, seat) => {
                if (!acc[seat.row]) acc[seat.row] = [];
                acc[seat.row].push(seat);
                return acc;
              }, {} as Record<string, typeof seats>)
            )
              .sort(([rowA], [rowB]) => rowA.localeCompare(rowB))
              .map(([row, seatsInRow]) => {
                const sortedSeats = seatsInRow.sort(
                  (a, b) => parseInt(a.column) - parseInt(b.column)
                );
                const midPoint = Math.floor(sortedSeats.length / 2);
                const leftSeats = sortedSeats.slice(0, midPoint);
                const rightSeats = sortedSeats.slice(midPoint);

                return (
                  <div
                    key={row}
                    className="flex items-center justify-center gap-2 w-full max-w-none"
                  >
                    <span className="w-4 text-sm font-medium text-gray-400">
                      {row}
                    </span>
                    <div
                      className="flex justify-end gap-1 min-w-0"
                      style={{ flex: "1 1 auto" }}
                    >
                      {leftSeats.map((seat) => renderSeat(seat))}
                    </div>
                    <div
                      className="w-8 md:w-12 flex-shrink-0"
                      aria-hidden="true"
                    ></div>
                    <div
                      className="flex justify-start gap-1 min-w-0"
                      style={{ flex: "1 1 auto" }}
                    >
                      {rightSeats.map((seat) => renderSeat(seat))}
                    </div>
                    <span className="w-4 text-sm font-medium text-gray-400">
                      {row}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </Card>
  );
};
