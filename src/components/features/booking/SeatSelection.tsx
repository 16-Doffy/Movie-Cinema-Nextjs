'import { Button } from "@/components/ui/button";' 
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Chair } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

export function SeatSelection({
  seats,
  selectedSeats,
  heldSeats,
  cart,
  onSeatClick,
  onAddToCart,
  onBack,
  onNext,
}: SeatSelectionProps) {
  const [selectedSeatType, setSelectedSeatType] = useState<string>("all");

  // Group seats by row
  const seatsByRow = seats.reduce((acc, seat) => {
    if (!acc[seat.row]) {
      acc[seat.row] = [];
    }
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<string, any[]>);

  const getSeatStatus = (seat: any) => {
    if (seat.status === "occupied") return "occupied";
    if (selectedSeats.find(s => s.id === seat.id)) return "selected";
    if (heldSeats.includes(seat.id)) return "held";
    return "available";
  };

  const getSeatClassName = (seat: any) => {
    const status = getSeatStatus(seat);
    const baseClasses = "w-8 h-8 rounded flex items-center justify-center text-xs font-medium cursor-pointer transition-all duration-200";
    
    switch (status) {
      case "selected":
        return `${baseClasses} bg-blue-500 text-white hover:bg-blue-600`;
      case "held":
        return `${baseClasses} bg-yellow-500 text-white hover:bg-yellow-600`;
      case "occupied":
        return `${baseClasses} bg-gray-600 text-gray-400 cursor-not-allowed`;
      default:
        return `${baseClasses} bg-gray-700 text-white hover:bg-gray-600`;
    }
  };

  const canProceed = selectedSeats.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Chọn Ghế</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Quay lại
          </Button>
          {canProceed && (
            <Button onClick={onAddToCart}>
              Thêm vào giỏ
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>

      {/* Seat Legend */}
      <Card className="bg-gray-800/50">
        <CardHeader>
          <CardTitle className="text-white text-lg">Chú thích</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-700 rounded"></div>
              <span className="text-gray-300">Có sẵn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-blue-500 rounded"></div>
              <span className="text-gray-300">Đã chọn</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-yellow-500 rounded"></div>
              <span className="text-gray-300">Đang giữ</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gray-600 rounded"></div>
              <span className="text-gray-300">Đã bán</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Screen */}
      <div className="text-center py-4">
        <div className="w-full h-2 bg-gray-600 rounded-lg mb-4"></div>
        <p className="text-gray-400 text-sm">Màn hình</p>
      </div>

      {/* Seat Grid */}
      <div className="space-y-4">
        {Object.entries(seatsByRow).map(([row, rowSeats]) => (
          <div key={row} className="flex items-center gap-4">
            <div className="w-8 text-center text-white font-semibold">
              {row}
            </div>
            <div className="flex gap-2">
              {rowSeats.map((seat) => (
                <div
                  key={seat.id}
                  className={getSeatClassName(seat)}
                  onClick={() => onSeatClick(seat)}
                  title={`${row}${seat.column} - ${seat.seat_type?.name || 'Standard'}`}
                >
                  {seat.column}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <Card className="bg-gray-800/50">
          <CardHeader>
            <CardTitle className="text-white text-lg">Ghế đã chọn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedSeats.map((seat) => (
                <div key={seat.id} className="flex items-center justify-between p-2 bg-gray-700/50 rounded">
                  <div className="flex items-center gap-2">
                    <Chair className="w-4 h-4 text-blue-400" />
                    <span className="text-white">
                      {seat.row}{seat.column} - {seat.audience_type}
                    </span>
                  </div>
                  <Badge variant="secondary">
                    {seat.price.toLocaleString()} VNĐ
                  </Badge>
                </div>
              ))}
              <div className="border-t border-gray-600 pt-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">Tổng:</span>
                  <span className="text-white font-bold">
                    {selectedSeats.reduce((sum, seat) => sum + seat.price, 0).toLocaleString()} VNĐ
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 
