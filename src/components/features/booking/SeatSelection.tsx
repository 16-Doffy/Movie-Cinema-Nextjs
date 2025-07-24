"use client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SeatLegend } from "./SeatLegend";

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

// Enhanced seat type styling with distinct visual indicators
const getSeatTypeStyle = (seatType?: any) => {
  if (!seatType) return {
    color: "#22c55e", // green-500
    typeName: "Standard",
    price: "45,000"
  };

  const typeName = seatType.seat_type_name?.toLowerCase() || "";
  const price = parseInt(seatType.seat_type_price || "45000").toLocaleString();
  
  // VIP seats - Purple theme
  if (typeName.includes("vip") || typeName.includes("premium")) {
    return {
      color: "#8b5cf6", // purple-500
      typeName: seatType.seat_type_name,
      price
    };
  }
  
  // Child seats - Pink theme
  if (typeName.includes("child") || typeName.includes("kid")) {
    return {
      color: "#ec4899", // pink-500
      typeName: seatType.seat_type_name,
      price
    };
  }
  
  // Standard/Adult seats - Teal theme
  return {
    color: "#14b8a6", // teal-500
    typeName: seatType.seat_type_name,
    price
  };
};

function getSeatColor(status: string) {
  switch (status) {
    case "selected": 
    case "user-held": return "#2563eb"; // blue-600 (user's selection - both selected and held)
    case "held": return "#d97706"; // amber-600 (held by others)
    case "occupied": return "#ef4444"; // red-500
    default: return "#22c55e"; // green-500 (available)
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

  const getSeatStatus = (seat: any) => {
    if (seat.status === "occupied") return "occupied";
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    const isUserHeld = userHeldSeats?.includes(seat.id);
    console.log('Seat:', seat.id, 'Selected seats:', selectedSeats.map(s => s.id), 'Is selected:', !!isSelected);
    if (isSelected) return "selected";
    if (isUserHeld) return "user-held";
    // Updated to check both Redis holds and database status 2 (reserved)
    if (heldSeats.includes(seat.id) || seat.status === "reserved") return "held";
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

      {/* Seat Legend */}
      <SeatLegend seatTypes={Array.from(
        new Set(seats.map(seat => seat.seat_type?.seat_type_name).filter(Boolean))
      ).map(typeName => {
        const seatWithType = seats.find(seat => seat.seat_type?.seat_type_name === typeName);
        return {
          id: (seatWithType?.seat_type?.id || typeName || 'unknown').toString(),
          seat_type_name: seatWithType?.seat_type?.seat_type_name || typeName || 'Tiêu chuẩn',
          seat_type_price: seatWithType?.seat_type?.seat_type_price || "45000"
        };
      })} />

      {/* Màn hình nổi bật */}
      <div className="w-full flex flex-col items-center mb-8">
        <div className="w-2/3 md:w-1/2 h-4 bg-gradient-to-r from-gray-400/60 via-white/80 to-gray-400/60 rounded-b-3xl shadow-lg mb-2"></div>
        <div className="text-gray-400 text-sm font-bold tracking-widest">MÀN HÌNH</div>
      </div>

      {/* Seat Grid căn giữa */}
      <div className="flex flex-col items-center w-full max-w-4xl">
        {(() => {
          // Tạo grid layout cố định như admin
          const seatMap = new Map<string, any>();
          seats.forEach((seat) => {
            seatMap.set(`${seat.row}${seat.column}`, seat);
          });

          // Tìm rows và cols từ data
          const rowSet = new Set(seats.map((s) => s.row));
          const colSet = new Set(seats.map((s) => parseInt(s.column)));
          const rows = Array.from(rowSet).sort();
          const cols = Array.from(colSet).sort((a, b) => a - b);

          return (
            <div className="flex flex-col items-center gap-2">
              {/* Row legends */}
              <div className="flex items-center gap-4">
                {/* Left row legend */}
                <div className="flex flex-col justify-center gap-2 mr-8">
                  {rows.map((row) => (
                    <span
                      key={`legend-left-${row}`}
                      className="w-6 h-8 flex items-center justify-center text-sm font-semibold text-white"
                    >
                      {row}
                    </span>
                  ))}
                </div>

                {/* Seat grid */}
                <div className="flex flex-col items-center gap-2">
                  {rows.map((row) => (
                    <div key={row} className="flex items-center gap-2">
                      {cols.map((col) => {
                        const seatKey = `${row}${col}`;
                        const seat = seatMap.get(seatKey);

                        // Chỉ hiển thị ghế có data
                        if (!seat) {
                          return (
                            <div
                              key={`empty-${row}-${col}`}
                              className="w-8 h-8"
                              aria-hidden="true"
                            />
                          );
                        }

                        const seatStatus = getSeatStatus(seat);
                        const seatTypeStyle = getSeatTypeStyle(seat.seat_type);
                        
                        return (
                          <button
                            key={seat.id}
                            className="focus:outline-none relative group"
                            onClick={() => {
                              if (seatStatus === 'occupied') return;
                              if (seatStatus === 'held') {
                                alert('Ghế này đang được người khác giữ và không thể chọn.');
                                return;
                              }
                              onSeatClick(seat);
                            }}
                            title={`${row}${seat.column} - ${seatTypeStyle.typeName} (${seatTypeStyle.price} VNĐ)${
                              seatStatus === 'held' ? ' (Người khác giữ)' : 
                              seatStatus === 'user-held' ? ' (Ghế của bạn)' : ''
                            }`}
                            style={{ 
                              cursor: seatStatus === 'occupied' || seatStatus === 'held' 
                                ? 'not-allowed' 
                                : 'pointer' 
                            }}
                          >
                            <SeatIcon 
                              color={getSeatColor(seatStatus)} 
                              selected={seatStatus === 'selected'} 
                            />
                            
                            {/* Small circle represents SEAT TYPE */}
                            <div 
                              className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-800"
                              style={{ backgroundColor: seatTypeStyle.color }}
                            />
                            
                            {/* Price tooltip on hover */}
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                              {seatTypeStyle.price} VNĐ
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Right row legend */}
                <div className="flex flex-col justify-center gap-2 ml-8">
                  {rows.map((row) => (
                    <span
                      key={`legend-right-${row}`}
                      className="w-6 h-8 flex items-center justify-center text-sm font-semibold text-white"
                    >
                      {row}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom column legend */}
              <div className="flex items-center gap-2 mt-4">
                <span className="w-6 h-8" />
                {cols.map((col) => (
                  <span
                    key={`bottom-col-${col}`}
                    className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-gray-400"
                  >
                    {col}
                  </span>
                ))}
                <span className="w-6 h-8" />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Selected Seats Summary */}
      {selectedSeats.length > 0 && (
        <Card className="bg-gray-800/50 mt-8 w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-white text-lg">Ghế đã chọn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {selectedSeats.map((seat: any) => {
                const seatTypeStyle = getSeatTypeStyle(seat.seat_type);
                return (
                  <div key={seat.id} className="flex items-center justify-between p-2 bg-gray-700/50 rounded">
                    <div className="flex items-center gap-2">
                      <SeatIcon color="#2563eb" selected />
                      <div className="text-left">
                        <span className="text-white">
                          {seat.row}{seat.column} - {seat.audience_type}
                        </span>
                        <div className="text-gray-400 text-sm">{seatTypeStyle.typeName}</div>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {seat.price.toLocaleString()} VNĐ
                    </Badge>
                  </div>
                );
              })}
              <div className="border-t border-gray-600 pt-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-white font-semibold">Tổng cộng:</span>
                  <span className="text-white font-bold text-lg">
                    {selectedSeats.reduce((total: number, seat: any) => total + seat.price, 0).toLocaleString()} VNĐ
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
