import { Card } from "@/components/ui/card";
import { Ticket } from "lucide-react";
import { SeatIcon } from "./SeatIcon";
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
    const isHeldByOther = heldSeats.includes(seat.id) && !isHeldByUser;

    let iconColor = "text-gray-500"; // Available (default)
    let fillColor = "#6B7280"; // Available fill

    // Status-based styling with more distinct colors
    if (seatStatus === "occupied") {
      iconColor = "text-red-500"; // Red for occupied
      fillColor = "#DC2626";
    } else if (isHeldByOther) {
      iconColor = "text-amber-600"; // Amber for seats held by others (non-interactive)
      fillColor = "#D97706";
    } else if (isHeldByUser) {
      iconColor = "text-blue-500"; // Blue for seats held by current user (can be released)
      fillColor = "#3B82F6";
    } else if (seatStatus === "available") {
      iconColor = "text-emerald-500"; // Green for available
      fillColor = "#10B981";
    }

    // Override with selection style
    if (isSelected) {
      iconColor = "text-orange-500";
      fillColor = "#F97316";
    }

    // Determine cursor and interaction state
    const isInteractable = !isDisabled && !isHeldByOther;

    return (
      <button
        key={seat.id}
        onClick={() => onSeatClick(seat)}
        disabled={!isInteractable}
        className={`relative transition-all duration-300 ${
          isInteractable ? "hover:scale-110" : "cursor-not-allowed opacity-75"
        } p-1`}
        aria-label={`Seat ${seat.row}${seat.column} - ${
          isHeldByOther
            ? "held by another user"
            : isHeldByUser
            ? "held by you"
            : seatStatus
        }`}
        title={`${seat.row}${seat.column} - ${
          isHeldByOther
            ? "Held by another user"
            : isHeldByUser
            ? "Held by you (click to release)"
            : seatStatus
        }`}
      >
        <SeatIcon
          className={`w-8 h-8 ${iconColor} drop-shadow-sm`}
          fill={fillColor}
        />
        {/* Status indicator */}
        <div
          className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
            seatStatus === "occupied"
              ? "bg-red-500"
              : isHeldByOther
              ? "bg-amber-600"
              : isHeldByUser
              ? "bg-blue-500"
              : seatStatus === "available"
              ? "bg-emerald-500"
              : "bg-gray-500"
          }`}
        />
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
        <div className="flex flex-wrap justify-center gap-6 text-sm">
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-full border border-green-500/30">
            <div className="relative">
              <SeatIcon
                className="w-6 h-6 text-emerald-500 drop-shadow-lg"
                fill="#10B981"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
            </div>
            <span className="text-emerald-300 font-medium">Available</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 rounded-full border border-blue-500/30">
            <div className="relative">
              <SeatIcon
                className="w-6 h-6 text-blue-500 drop-shadow-lg"
                fill="#3B82F6"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
            </div>
            <span className="text-blue-300 font-medium">Your Hold</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-amber-600/10 to-amber-700/10 rounded-full border border-amber-600/30">
            <div className="relative">
              <SeatIcon
                className="w-6 h-6 text-amber-600 drop-shadow-lg"
                fill="#D97706"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-600 shadow-lg shadow-amber-600/50" />
            </div>
            <span className="text-amber-300 font-medium">Held by Others</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-red-500/10 to-red-600/10 rounded-full border border-red-500/30">
            <div className="relative">
              <SeatIcon
                className="w-6 h-6 text-red-500 drop-shadow-lg"
                fill="#DC2626"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50" />
            </div>
            <span className="text-red-300 font-medium">Occupied</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-full border border-orange-500/30">
            <div className="relative">
              <SeatIcon
                className="w-6 h-6 text-orange-500 drop-shadow-lg"
                fill="#F97316"
              />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-orange-500 shadow-lg shadow-orange-500/50" />
            </div>
            <span className="text-orange-300 font-medium">Selected</span>
          </div>
        </div>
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
