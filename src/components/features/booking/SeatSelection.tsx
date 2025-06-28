'import { Button } from "@/components/ui/button";' 
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface SeatSelectionProps {
  seats: any[];
  selectedSeats: any[];
  heldSeats: string[];
  cart: any[];
  onSeatClick: (seat: any) => void;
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
  const renderSeat = (seat: any) => {
    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    const seatStatus = seat.status;
    const isHeld = heldSeats.includes(seat.id);

    // Allow deselecting seats that are selected by the user, even if reserved/held
    const isDisabled = seatStatus === "occupied" || ((seatStatus === "reserved" || isHeld) && !isSelected);

    let bgColor = "bg-gray-200"; // Available (default)
    let textColor = "text-gray-700";

    // Status-based styling
    if (seatStatus === "occupied") {
      bgColor = "bg-red-500"; // Red for occupied
      textColor = "text-white";
    } else if (seatStatus === "reserved" || isHeld) {
      bgColor = "bg-yellow-500"; // Yellow for reserved/held
      textColor = "text-white";
    } else if (seatStatus === "available") {
      bgColor = "bg-green-500"; // Green for available
      textColor = "text-white";
    }

    // Override with selection style
    if (isSelected) {
      bgColor = "bg-blue-600";
      textColor = "text-white";
    }

    return (
      <button
        key={seat.id}
        onClick={() => {
          if (!isDisabled) onSeatClick(seat);
        }}
        disabled={isDisabled}
        className={`w-8 h-8 rounded text-xs font-medium transition-all duration-300 ${bgColor} ${textColor} ${
          !isDisabled ? "hover:scale-110" : "cursor-not-allowed opacity-75"
        } flex flex-col items-center justify-center`}
        aria-label={`Seat ${seat.row}${seat.column} - ${seatStatus}`}
        title={`${seat.row}${seat.column} - ${seatStatus}${
          isHeld ? " (held)" : ""
        }`}
      >
        <span>{seat.row}{seat.column}</span>
        {seat.seat_type && seat.seat_type.seat_type_price && (
          <span className="text-[10px] text-white font-normal leading-none">
            {Number(seat.seat_type.seat_type_price).toLocaleString()}đ
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <span className="h-5 w-5 text-white">💺</span>
        </div>
        Chọn ghế
      </h2>

      <div className="space-y-6">
        {/* Screen */}
        <div className="mb-10">
          <div className="relative h-20 mb-8">
            <div className="absolute inset-x-0 top-1/2 h-16 w-full bg-gradient-to-t from-blue-900/15 to-transparent blur-xl"></div>
            <div className="absolute inset-x-0 top-0 h-20 w-full border-b-4 border-blue-500/30 rounded-b-[50%] bg-gradient-to-b from-blue-900/10 to-transparent"></div>
            <p className="absolute inset-x-0 top-1/2 text-center text-base font-medium text-gray-300 tracking-[0.2em]">
              MÀN HÌNH
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-full border border-green-500/30">
              <div className="w-6 h-6 bg-green-500 rounded-full"></div>
              <span className="text-emerald-300 font-medium">
                Có sẵn
              </span>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 rounded-full border border-yellow-500/30">
              <div className="w-6 h-6 bg-yellow-500 rounded-full"></div>
              <span className="text-yellow-300 font-medium">
                Đã đặt/Giữ
              </span>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-red-500/10 to-red-600/10 rounded-full border border-red-500/30">
              <div className="w-6 h-6 bg-red-500 rounded-full"></div>
              <span className="text-red-300 font-medium">
                Đã bán
              </span>
            </div>
            <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-blue-600/10 rounded-full border border-blue-500/30">
              <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
              <span className="text-blue-300 font-medium">
                Đã chọn
              </span>
            </div>
          </div>
        </div>

        {/* Seat Grid */}
        <div className="flex justify-center">
          <div className="grid grid-cols-10 gap-1 max-w-2xl">
            {[...seats]
              .sort((a, b) => {
                if (a.row < b.row) return -1;
                if (a.row > b.row) return 1;
                return Number(a.column) - Number(b.column);
              })
              .map((seat) => renderSeat(seat))}
          </div>
        </div>

        {/* Selected Seats Summary */}
        {selectedSeats.length > 0 && (
          <div className="p-4 bg-gradient-to-br from-blue-900/20 to-gray-900/60 rounded-xl border border-blue-500/30">
            <h3 className="text-lg font-semibold text-white mb-2">
              Ghế đã chọn ({selectedSeats.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {selectedSeats.map((seat) => (
                <span
                  key={seat.id}
                  className="px-3 py-1 bg-blue-500/20 border border-blue-500/50 rounded-full text-blue-200 text-sm flex items-center gap-2"
                >
                  {seat.row}{seat.column}
                  {seat.seat_type && seat.seat_type.seat_type_price && (
                    <span className="ml-2 text-xs text-blue-300 font-medium">
                      {Number(seat.seat_type.seat_type_price).toLocaleString()} VNĐ
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="mt-6 flex gap-3">
        <Button
          onClick={onBack}
          variant="outline"
          className="flex-1 bg-gradient-to-r from-gray-600/20 to-gray-700/20 border-gray-500/50 hover:bg-gradient-to-r hover:from-gray-600/30 hover:to-gray-700/30 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Quay lại
        </Button>
        <Button
          onClick={() => {
            console.log("[SeatSelection] Nút Tiếp theo được bấm");
            onAddToCart();
          }}
          disabled={selectedSeats.length === 0}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
        >
          Tiếp theo: Sản phẩm
          <ArrowRight className="h-5 w-5 ml-2" />
        </Button>
      </div>
    </div>
  );
}; 
