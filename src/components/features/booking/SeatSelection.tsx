"use client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SeatSelectionProps {
  seats: any[];
  selectedSeats: any[];
  heldSeats: string[];
  userHeldSeats?: string[]; // Seats held by current user
  cart: any[];
  onSeatClick: (seat: any) => void;
  onAddToCart: () => void;
  onBack: () => void;
  onNext: () => void;
}

// Icon ghế SVG đẹp, nhận props màu
function SeatIcon({ color, selected, ...props }: { color: string; selected?: boolean; [key: string]: any }) {
  return (
    <svg
      width="32"
      height="32"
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

function getSeatColor(status: string) {
  switch (status) {
    case "selected": return "#2563eb"; // blue-600
    case "user-held": return "#3b82f6"; // blue-500 (user held seats)
    case "held": return "#d97706"; // amber-600 (held by others)
    case "occupied": return "#ef4444"; // red-500
    default: return "#22c55e"; // green-500
  }
}

export function SeatSelection({
  seats,
  selectedSeats,
  heldSeats,
  userHeldSeats,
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
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    const isUserHeld = userHeldSeats?.includes(seat.id);
    console.log('Seat:', seat.id, 'Selected seats:', selectedSeats.map(s => s.id), 'Is selected:', !!isSelected);
    if (isSelected) return "selected";
    if (isUserHeld) return "user-held";
    if (heldSeats.includes(seat.id)) return "held";
    return "available";
  };

  const canProceed = selectedSeats.length > 0;

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex items-center justify-between w-full max-w-3xl mb-4">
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

      {/* Legend đẹp */}
      <div className="flex gap-6 mb-6 bg-gray-800/80 rounded-xl px-8 py-4 shadow-lg">
        <div className="flex items-center gap-2">
          <SeatIcon color="#22c55e" />
          <span className="text-gray-200">Có sẵn</span>
        </div>
        <div className="flex items-center gap-2">
          <SeatIcon color="#2563eb" />
          <span className="text-gray-200">Đã chọn</span>
        </div>
        <div className="flex items-center gap-2">
          <SeatIcon color="#3b82f6" />
          <span className="text-gray-200">Ghế của bạn</span>
        </div>
        <div className="flex items-center gap-2">
          <SeatIcon color="#d97706" />
          <span className="text-gray-200">Người khác giữ</span>
        </div>
        <div className="flex items-center gap-2">
          <SeatIcon color="#ef4444" />
          <span className="text-gray-200">Đã bán</span>
        </div>
      </div>

      {/* Màn hình nổi bật */}
      <div className="w-full flex flex-col items-center mb-8">
        <div className="w-2/3 md:w-1/2 h-4 bg-gradient-to-r from-gray-400/60 via-white/80 to-gray-400/60 rounded-b-3xl shadow-lg mb-2"></div>
        <div className="text-gray-400 text-sm font-bold tracking-widest">MÀN HÌNH</div>
      </div>

      {/* Seat Grid căn giữa */}
      <div className="flex flex-col gap-2 items-center w-full">
        {Object.entries(seatsByRow).map(([row, rowSeats]) => (
          <div key={row} className="flex items-center gap-4">
            <div className="w-8 min-w-[2rem] text-right text-white font-semibold">
              {row}
            </div>
            <div className="flex gap-2">
              {(rowSeats as any[])
                .slice()
                .sort((a: any, b: any) => Number(a.column) - Number(b.column))
                .map((seat: any) => (
                  <button
                    key={seat.id}
                    className="focus:outline-none"
                    onClick={() => {
                      const seatStatus = getSeatStatus(seat);
                      if (seatStatus === 'occupied') return;
                      if (seatStatus === 'held') {
                        alert('Ghế này đang được người khác giữ và không thể chọn.');
                        return;
                      }
                      onSeatClick(seat);
                    }}
                    title={`${row}${seat.column} - ${seat.seat_type?.name || 'Standard'}${
                      getSeatStatus(seat) === 'held' ? ' (Người khác giữ)' : 
                      getSeatStatus(seat) === 'user-held' ? ' (Ghế của bạn)' : ''
                    }`}
                    style={{ 
                      cursor: getSeatStatus(seat) === 'occupied' || getSeatStatus(seat) === 'held' 
                        ? 'not-allowed' 
                        : 'pointer' 
                    }}
                  >
                    <SeatIcon color={getSeatColor(getSeatStatus(seat))} selected={getSeatStatus(seat) === 'selected'} />
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <Card className="bg-gray-800/50 mt-8 w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-white text-lg">Ghế đã chọn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedSeats.map((seat: any) => (
                <div key={seat.id} className="flex items-center justify-between p-2 bg-gray-700/50 rounded">
                  <div className="flex items-center gap-2">
                    <SeatIcon color="#2563eb" selected />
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
                    {selectedSeats.reduce((sum: number, seat: any) => sum + seat.price, 0).toLocaleString()} VNĐ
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
