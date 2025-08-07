"use client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SeatLegend } from "./SeatLegend";

interface SeatSelectionProps {
  seats: any[];
  selectedSeats: any[];
  heldSeats: string[];
  userHeldSeats?: string[];
  cart: any[];
  onSeatClick: (seat: any) => void;
  onAddToCart: () => void;
  onBack: () => void;
  onNext: () => void;
}

function SeatIcon({ color, selected, isCouple = false, ...props }: { color: string; selected?: boolean; isCouple?: boolean; [key: string]: any }) {
  if (isCouple) {
    return (
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`transition-all duration-200 sm:w-8 sm:h-8 ${selected ? 'scale-110 drop-shadow-lg' : ''}`}
        style={{ filter: selected ? 'brightness(1.2)' : undefined }}
        {...props}
      >
        {/* Left seat */}
        <rect x="2" y="12" width="14" height="10" rx="4" fill={color} />
        <rect x="4" y="22" width="3" height="6" rx="2" fill={color} />
        <rect x="13" y="22" width="3" height="6" rx="2" fill={color} />
        <rect x="6" y="6" width="6" height="8" rx="4" fill={color} opacity="0.7" />
        <rect x="8" y="2" width="2" height="6" rx="2" fill={color} opacity="0.5" />
        
        {/* Right seat */}
        <rect x="16" y="12" width="14" height="10" rx="4" fill={color} />
        <rect x="18" y="22" width="3" height="6" rx="2" fill={color} />
        <rect x="27" y="22" width="3" height="6" rx="2" fill={color} />
        <rect x="20" y="6" width="6" height="8" rx="4" fill={color} opacity="0.7" />
        <rect x="22" y="2" width="2" height="6" rx="2" fill={color} opacity="0.5" />
        
        {/* Connecting line */}
        <rect x="15" y="16" width="2" height="2" rx="1" fill={color} opacity="0.8" />
      </svg>
    );
  }

  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-200 sm:w-8 sm:h-8 ${selected ? 'scale-110 drop-shadow-lg' : ''}`}
      style={{ filter: selected ? 'brightness(1.2)' : undefined }}
      {...props}
    >
      <rect x="6" y="12" width="20" height="10" rx="4" fill={color} />
      <rect x="8" y="22" width="4" height="6" rx="2" fill={color} />
      <rect x="20" y="22" width="4" height="6" rx="2" fill={color} />
      <rect x="10" y="6" width="12" height="8" rx="4" fill={color} opacity="0.7" />
      <rect x="14" y="2" width="4" height="6" rx="2" fill={color} opacity="0.5" />
    </svg>
  );
}

const getSeatTypeStyle = (seatType?: any) => {
  if (!seatType) return {
    color: "#22c55e",
    typeName: "Standard",
    price: "0",
    bgColor: "#dcfce7",
    borderColor: "#22c55e"
  };

  const typeName = seatType.seat_type_name?.toLowerCase() || "";
  // Get price from API, don't hardcode
  const price = seatType.seat_type_price ? parseInt(seatType.seat_type_price).toLocaleString() : "0";
  
  if (typeName.includes("vip") || typeName.includes("premium")) {
    return {
      color: "#8b5cf6",
      typeName: seatType.seat_type_name,
      price,
      bgColor: "#f3e8ff",
      borderColor: "#8b5cf6"
    };
  }
  
  if (typeName.includes("child") || typeName.includes("kid")) {
    return {
      color: "#ec4899",
      typeName: seatType.seat_type_name,
      price,
      bgColor: "#fce7f3",
      borderColor: "#ec4899"
    };
  }

  if (typeName.includes("couple") || typeName.includes("đôi") || typeName.includes("double")) {
    return {
      color: "#f59e0b",
      typeName: seatType.seat_type_name,
      price,
      bgColor: "#fef3c7",
      borderColor: "#f59e0b"
    };
  }

  if (typeName.includes("recliner") || typeName.includes("nằm")) {
    return {
      color: "#06b6d4",
      typeName: seatType.seat_type_name,
      price,
      bgColor: "#cffafe",
      borderColor: "#06b6d4"
    };
  }
  
  return {
    color: "#14b8a6",
    typeName: seatType.seat_type_name,
    price,
    bgColor: "#ccfbf1",
    borderColor: "#14b8a6"
  };
};

function getSeatColor(status: string) {
  switch (status) {
    case "selected": return "#2563eb"; // Blue for selected seats
    case "user-held": return "#3b82f6"; // Blue for user-held seats (pending orders)
    case "held": return "#d97706"; // Orange for held by others (including reserved/pending)
    case "occupied": return "#ef4444"; // Red for sold seats
    default: return "#22c55e"; // Green for available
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
  // Debug props
  console.log('SeatSelection props:', {
    selectedSeats: selectedSeats.map(s => s.id),
    userHeldSeats,
    heldSeats
  });
  const getSeatStatus = (seat: any) => {
    console.log('=== getSeatStatus for seat', seat.id, '===');
    console.log('Seat status from API:', seat.status);
    console.log('Is in selectedSeats:', selectedSeats.some(s => s.id === seat.id));
    console.log('Is in userHeldSeats:', userHeldSeats?.includes(seat.id));
    console.log('Is in heldSeats:', heldSeats.includes(seat.id));
    
    // Kiểm tra occupied trước tiên - không thể chọn ghế đã bán
    if (seat.status === 'occupied' || seat.is_occupied) {
      console.log('Seat', seat.id, 'is occupied');
      return 'occupied';
    }
        
    // Kiểm tra selected - ghế user đã chọn (ưu tiên cao nhất)
    if (selectedSeats.some(s => s.id === seat.id)) {
      console.log('Seat', seat.id, 'is selected - found in selectedSeats');
      return 'selected';
    }
    
    // Kiểm tra pending orders (reserved status) - logic giống admin
    if (seat.status === 'reserved') {
      const isHeldByUser = userHeldSeats?.includes(seat.id);
      if (isHeldByUser) {
        console.log('Seat', seat.id, 'is pending order held by user');
        return 'user-held';
      } else {
        console.log('Seat', seat.id, 'is pending order held by others');
        return 'held';
      }
    }
    
    // Kiểm tra held - ghế người khác đang giữ (Redis holds)
    if (heldSeats.includes(seat.id) && !userHeldSeats?.includes(seat.id)) {
      console.log('Seat', seat.id, 'is held by others');
      return 'held';
    }
    
    // Còn lại là available
    console.log('Seat', seat.id, 'is available');
    return 'available';
  };

  const canProceed = selectedSeats.length > 0;

  // Create seat map and get rows/cols
  const seatMap = new Map<string, any>();
  seats.forEach((seat) => {
    seatMap.set(`${seat.row}${seat.column}`, seat);
  });

  const rowSet = new Set(seats.map((s) => s.row));
  const colSet = new Set(seats.map((s) => parseInt(s.column)));
  const rows = Array.from(rowSet).sort();
  const cols = Array.from(colSet).sort((a, b) => a - b);

  return (
         <div className="flex flex-col lg:flex-row w-full h-full max-h-screen overflow-hidden bg-background">
       {/* Left Side - Seat Selection */}
       <div className="flex-1 flex flex-col items-center lg:pr-4 min-h-0 overflow-hidden lg:max-h-screen lg:overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between w-full max-w-3xl mb-3 sm:mb-4 md:mb-6 px-2 sm:px-4">
          <h2 className="text-base sm:text-lg md:text-2xl font-bold text-foreground">Choose Seats</h2>
          <div className="flex gap-1 sm:gap-2">
            <Button variant="outline" onClick={onBack} className="text-xs sm:text-sm px-2 sm:px-4">
              <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Back
            </Button>
            {canProceed && (
              <Button onClick={onAddToCart} className="text-xs sm:text-sm px-2 sm:px-4">
                Add to Cart
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-1 sm:ml-2" />
              </Button>
            )}
          </div>
        </div>

        {/* Seat Legend */}
        <div className="w-full px-2 sm:px-4 mb-2 sm:mb-3 md:mb-4">
          <SeatLegend seatTypes={Array.from(
            new Set(seats.map(seat => seat.seat_type?.seat_type_name).filter(Boolean))
          ).map(typeName => {
            const seatWithType = seats.find(seat => seat.seat_type?.seat_type_name === typeName);
            return {
              id: (seatWithType?.seat_type?.id || typeName || 'unknown').toString(),
              seat_type_name: seatWithType?.seat_type?.seat_type_name || typeName || 'Standard',
              seat_type_price: seatWithType?.seat_type?.seat_type_price || "45000"
            };
          })} />
        </div>

        {/* Screen */}
        <div className="w-full flex flex-col items-center mb-3 sm:mb-4 md:mb-6">
          <div className="w-2/3 md:w-1/2 h-1.5 sm:h-2 md:h-4 bg-gradient-to-r from-gray-400/60 via-white/80 to-gray-400/60 rounded-b-3xl shadow-lg mb-1 sm:mb-2"></div>
          <div className="text-gray-400 text-xs sm:text-sm font-bold tracking-widest">SCREEN</div>
        </div>

                 {/* Seat Grid Container */}
         <div className="flex flex-col items-center w-full max-w-4xl px-2 sm:px-4 flex-1 overflow-hidden min-h-0" style={{ minHeight: 'fit-content' }}>
           {/* Scroll indicator for mobile only */}
           <div className="text-xs text-muted-foreground mb-2 sm:hidden text-center">
             ← Scroll horizontally/vertically to see more seats →
           </div>
           
           {/* Enhanced scroll indicator for desktop */}
           <div className="hidden sm:block text-xs text-muted-foreground mb-2 text-center">
             All seats are visible - scroll if needed
           </div>
          
                     {/* Main seat grid with improved scroll handling */}
           <div className="w-full h-64 sm:h-auto max-h-64 sm:max-h-none sm:overflow-visible overflow-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
             <div className="flex flex-col items-center gap-0.5 sm:gap-1 md:gap-2 min-w-max py-2 sm:py-4 px-1 sm:px-2" style={{ minHeight: 'fit-content', maxWidth: '100%', paddingBottom: '2rem' }}>
            {/* Row legends */}
            <div className="flex items-center gap-1 sm:gap-4 w-full justify-center">
              {/* Left row legend */}
              <div className="flex flex-col justify-center gap-0.5 sm:gap-1 md:gap-2 mr-1 sm:mr-2 md:mr-8">
                {rows.map((row) => (
                                        <span
                        key={`legend-left-${row}`}
                        className="w-3 h-4 sm:w-4 sm:h-6 md:w-6 md:h-8 flex items-center justify-center text-xs font-semibold text-foreground"
                      >
                        {row}
                      </span>
                ))}
              </div>

              {/* Seat grid */}
              <div className="flex flex-col items-center gap-0.5 sm:gap-1 md:gap-2">
                {rows.map((row) => (
                  <div key={row} className="flex items-center gap-0.5 sm:gap-1 md:gap-2">
                    {cols.map((col) => {
                      const seatKey = `${row}${col}`;
                      const seat = seatMap.get(seatKey);

                      if (!seat) {
                        return (
                          <div
                            key={`empty-${row}-${col}`}
                            className="w-6 h-6 sm:w-8 sm:h-8"
                            aria-hidden="true"
                          />
                        );
                      }

                      const seatStatus = getSeatStatus(seat);
                      const seatTypeStyle = getSeatTypeStyle(seat.seat_type);
                      const isCoupleSeat = seatTypeStyle.typeName.toLowerCase().includes("couple") || 
                                         seatTypeStyle.typeName.toLowerCase().includes("đôi") ||
                                         seatTypeStyle.typeName.toLowerCase().includes("double");
                      
                                              return (
                          <button
                            key={seat.id}
                            className="focus:outline-none relative group p-1 sm:p-0"
                            onClick={() => {
                              console.log('=== Seat Click ===');
                              console.log('Seat ID:', seat.id);
                              console.log('Seat Status:', seatStatus);
                              console.log('Is Selected:', selectedSeats.some(s => s.id === seat.id));
                              
                              // Don't allow clicking sold seats
                              if (seatStatus === 'occupied') {
                                alert('This seat has been sold and cannot be selected.');
                                return;
                              }
                              
                              // Don't allow clicking seats held by others
                              if (seatStatus === 'held') {
                                alert('This seat is being held by someone else and cannot be selected.');
                                return;
                              }
                              
                              // Allow clicking available or selected (to unselect)
                              console.log('Calling onSeatClick for seat:', seat.id);
                              onSeatClick(seat);
                            }}
                            title={`${row}${seat.column} - ${seatTypeStyle.typeName} (${seatTypeStyle.price} VND)${
                              seatStatus === 'held' ? ' (Held by others)' : 
                              userHeldSeats?.includes(seat.id) ? ' (Your seat)' : ''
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
                            isCouple={isCoupleSeat}
                          />
                          
                          {/* Seat type indicator */}
                          <div 
                            className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-2 h-2 sm:w-3 sm:h-3 rounded-full border-2 border-white shadow-sm"
                            style={{ backgroundColor: seatTypeStyle.color }}
                          />
                          
                          {/* Price tooltip */}
                          <div className="absolute -top-6 sm:-top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                            {seatTypeStyle.price} VND
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Right row legend */}
              <div className="flex flex-col justify-center gap-0.5 sm:gap-1 md:gap-2 ml-1 sm:ml-2 md:ml-8">
                {rows.map((row) => (
                                        <span
                        key={`legend-right-${row}`}
                        className="w-3 h-4 sm:w-4 sm:h-6 md:w-6 md:h-8 flex items-center justify-center text-xs font-semibold text-foreground"
                      >
                        {row}
                      </span>
                ))}
              </div>
            </div>

            {/* Bottom column legend */}
            <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2 mt-1 sm:mt-2 md:mt-4 w-full justify-center">
              <span className="w-3 h-4 sm:w-4 sm:h-6 md:w-6 md:h-8" />
              <div className="flex items-center gap-0.5 sm:gap-1 md:gap-2">
                {cols.map((col) => (
                                          <span
                          key={`bottom-col-${col}`}
                          className="w-4 h-4 sm:w-6 sm:h-6 md:w-8 md:h-8 flex items-center justify-center text-xs font-semibold text-muted-foreground"
                        >
                          {col}
                        </span>
                ))}
              </div>
              <span className="w-3 h-4 sm:w-4 sm:h-6 md:w-6 md:h-8" />
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Right Side - Selected Seats Summary */}
    <div className="w-full lg:w-80 xl:w-96 lg:border-l lg:border-border/50 lg:pl-4 lg:pr-4 lg:min-h-0 mt-4 lg:mt-0 flex-shrink-0">
      {/* Selected Seats Summary - Improved Design */}
      <div className="w-full h-full lg:overflow-y-auto">
          {selectedSeats.length > 0 ? (
            <Card className="border-2 border-primary/20 shadow-lg mb-4 lg:mb-0 max-h-48 lg:max-h-none overflow-y-auto">
              <CardHeader className="pb-3 bg-gradient-to-r from-primary/5 to-primary/10">
                <CardTitle className="text-foreground text-base sm:text-lg flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  Selected Seats ({selectedSeats.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  {selectedSeats.map((seat: any) => {
                    const seatTypeStyle = getSeatTypeStyle(seat.seat_type);
                    return (
                      <div 
                        key={seat.id} 
                        className="flex items-center justify-between p-3 sm:p-4 rounded-xl border-2 shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-card to-muted/30"
                        style={{ 
                          borderColor: seatTypeStyle.borderColor
                        }}
                      >
                        <div className="flex items-center gap-3 sm:gap-4">
                          <div className="relative">
                            <SeatIcon 
                              color={seatTypeStyle.color} 
                              selected 
                              isCouple={seatTypeStyle.typeName.toLowerCase().includes("couple") || 
                                        seatTypeStyle.typeName.toLowerCase().includes("đôi") ||
                                        seatTypeStyle.typeName.toLowerCase().includes("double")}
                            />
                            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white shadow-sm"
                                 style={{ backgroundColor: seatTypeStyle.color }}></div>
                          </div>
                          <div className="text-left min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-foreground font-bold text-base sm:text-lg">
                                {seat.row}{seat.column}
                              </span>
                              <span className="text-muted-foreground text-xs px-2 py-0.5 bg-muted rounded-full">
                                {seat.audience_type}
                              </span>
                            </div>
                            <div className="text-muted-foreground text-sm flex items-center gap-2">
                              <span className="font-medium text-foreground">{seatTypeStyle.typeName}</span>
                              {(seatTypeStyle.typeName.toLowerCase().includes("couple") || 
                                seatTypeStyle.typeName.toLowerCase().includes("đôi") ||
                                seatTypeStyle.typeName.toLowerCase().includes("double")) && (
                                <span className="inline-flex items-center gap-1 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full flex-shrink-0 font-medium">
                                  <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
                                  <span className="hidden sm:inline">Couple Seat</span>
                                  <span className="sm:hidden">Couple</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge 
                            className="font-bold text-sm sm:text-base px-3 py-1 shadow-md"
                            style={{ 
                              backgroundColor: seatTypeStyle.color,
                              color: 'white'
                            }}
                          >
                            {seat.price.toLocaleString()} VND
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                  <div className="border-t-2 border-primary/20 pt-4 mt-4">
                    <div className="flex items-center justify-between bg-gradient-to-r from-primary/5 to-primary/10 p-3 rounded-lg">
                      <span className="text-foreground font-bold text-base sm:text-lg">Total:</span>
                      <span className="text-foreground font-bold text-lg sm:text-xl text-primary">
                        {selectedSeats.reduce((total: number, seat: any) => total + seat.price, 0).toLocaleString()} VND
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-dashed border-muted-foreground/30 bg-muted/20">
              <CardContent className="py-8 sm:py-12">
                                  <div className="text-center text-muted-foreground">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-muted rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="text-sm sm:text-base md:text-lg font-medium mb-2">No seats selected</div>
                    <div className="text-xs sm:text-sm">Please select seats from the map above</div>
                  </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
} 
