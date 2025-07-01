import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  Ticket,
  ShoppingCart,
} from "lucide-react";
import { ChairIcon } from "./ChairIcon";
import type {
  EmployeeBookingSeat,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
} from "@/types";

interface SeatSelectionProps {
  seats: EmployeeBookingSeat[];
  selectedSeats: EmployeeBookingSelectedSeat[];
  heldSeats: string[];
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
  cart,
  onSeatClick,
  onAddToCart,
  onBack,
  onNext,
}: SeatSelectionProps) => {
  const renderSeat = (seat: EmployeeBookingSeat) => {
    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    const seatStatus = seat.status;
    const isDisabled = seatStatus == "occupied";
    const isHeld = heldSeats.includes(seat.id);

    let iconColor = "text-gray-500"; // Available (default)
    let fillColor = "#6B7280"; // Available fill

    // Status-based styling with more distinct colors
    if (seatStatus === "occupied") {
      iconColor = "text-red-500"; // Red for occupied
      fillColor = "#DC2626";
    } else if (seatStatus === "reserved" || isHeld) {
      iconColor = "text-yellow-500"; // Yellow for reserved/held
      fillColor = "#EAB308";
    } else if (seatStatus === "available") {
      iconColor = "text-emerald-500"; // Green for available
      fillColor = "#10B981";
    }

    // Override with selection style
    if (isSelected) {
      iconColor = "text-orange-500";
      fillColor = "#F97316";
    }

    return (
      <button
        key={seat.id}
        onClick={() => onSeatClick(seat)}
        disabled={isDisabled}
        className={`relative transition-all duration-300 ${
          !isDisabled ? "hover:scale-110" : "cursor-not-allowed opacity-75"
        } p-1`}
        aria-label={`Seat ${seat.row}${seat.column} - ${seatStatus}`}
        title={`${seat.row}${seat.column} - ${seatStatus}${
          isHeld ? " (held)" : ""
        }`}
      >
        <ChairIcon
          className={`w-8 h-8 ${iconColor} drop-shadow-sm`}
          fill={fillColor}
        />
        {/* Status indicator */}
        <div
          className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
            seatStatus === "occupied"
              ? "bg-red-500"
              : seatStatus === "reserved" || isHeld
              ? "bg-yellow-500"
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
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-3 text-white">
          <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
            <Ticket className="h-5 w-5 text-white" />
          </div>
          Select Seats
        </h2>
        <Button
          onClick={onBack}
          variant="outline"
          className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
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

      {/* Combined Next Button */}
      <div className="mt-6 flex gap-3">
        {selectedSeats.length > 0 ? (
          <Button
            onClick={onAddToCart}
            className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
          >
            <ShoppingCart className="h-5 w-5 mr-2" />
            Next <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
          </Button>
        ) : (
          <Button
            onClick={onNext}
            disabled={
              cart.filter((item) => item.type === "ticket").length === 0
            }
            className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
          >
            {cart.filter((item) => item.type === "ticket").length === 0
              ? "Select seats to continue"
              : "Next: Food & Beverages"}
            <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
          </Button>
        )}
      </div>
    </Card>
  );
}; 