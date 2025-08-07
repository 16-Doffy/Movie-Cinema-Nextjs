"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Users, Ticket, Star, Heart, Crown, Clock as ClockIcon, Info, ShoppingBag } from "lucide-react";
import { movieApi } from "@/api/modules/movies";
import { schedulesApi } from "@/api/modules/schedules";
import { seatsApi } from "@/api/modules/seats";
import { useSocket } from "@/hooks/features/use-socket";
import { SeatSelection } from "@/components/admin/employee-booking/SeatSelection";
// import { SeatLegend } from "@/components/admin/employee-booking/server/SeatLegend";
import { SeatIcon } from "@/components/admin/employee-booking/SeatIcon";
import { socketService } from "@/lib/socket";
import Cookies from "js-cookie";

// Add TypeScript declaration for navigation flags
declare global {
  interface Window {
    isNavigatingToCombo?: boolean;
    isNavigatingToSeats?: boolean;
    isNavigatingToPayment?: boolean;
  }
}

export default function MobileSeatsPage() {
  const params = useParams();
  const router = useRouter();
  const scheduleId = params.scheduleId as string;
  
  const [schedule, setSchedule] = useState<any>(null);
  const [seats, setSeats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [audienceTypes, setAudienceTypes] = useState<Record<string, string>>({});
  const [holdingSeats, setHoldingSeats] = useState<string[]>([]);
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [processingSeats, setProcessingSeats] = useState(false);
  
  // Socket for real-time seat updates
  const { socketConnected, setupSeatListeners } = useSocket();

  // Check authentication
  useEffect(() => {
    const token = Cookies.get("accessToken");
    if (!token) {
      // console.log("🔐 No token found, redirecting to login");
      router.push("/login-required");
      return;
    }
  }, [router]);



  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch schedule details
        const scheduleData = await schedulesApi.getById(Number(scheduleId));
        setSchedule(scheduleData);
        
        // Fetch seats data
        const seatsData = await seatsApi.getScheduleSeats(Number(scheduleId));
        
        const mapStatus = (status: number) => {
          switch (status) {
            case 1: return "available";
            case 2: return "reserved";
            case 3: return "occupied";
            default: return "available";
          }
        };

        // Transform seats data
        const transformedSeats = seatsData
          .map((apiSeat: any) => {
            if (!apiSeat || !apiSeat.seat) {
              return null;
            }
            
            // Determine seat type based on seat_type or other criteria
            let seatType = "REGULAR";
            if (apiSeat.seat.seatType?.seat_type_name?.toLowerCase().includes("vip")) {
              seatType = "VIP";
            } else if (apiSeat.seat.seatType?.seat_type_name?.toLowerCase().includes("couple")) {
              seatType = "COUPLE";
            } else if (apiSeat.seat.seatType?.seat_type_name?.toLowerCase().includes("child")) {
              seatType = "CHILD";
            }
            
            return {
              id: apiSeat.seat.id,
              row: apiSeat.seat.seat_row,
              column: apiSeat.seat.seat_column,
              status: mapStatus(apiSeat.status),
              seat_type: apiSeat.seat.seatType,
              seat_type_key: seatType,
              price: apiSeat.seat.seatType?.seat_type_price || 45000,
              is_couple: seatType === "COUPLE"
            };
          })
          .filter(Boolean);
        
        setSeats(transformedSeats);
        // Khôi phục selectedSeats nếu có trong localStorage và đúng scheduleId
        const storedSeats = localStorage.getItem("selectedSeats");
        const storedSchedule = localStorage.getItem("selectedSchedule");
        if (storedSeats && storedSchedule) {
          try {
            const parsedSeats = JSON.parse(storedSeats);
            const parsedSchedule = JSON.parse(storedSchedule);
            if (parsedSchedule?.id === Number(scheduleId)) {
              setSelectedSeats(parsedSeats);
            }
          } catch (e) {
            // Nếu lỗi thì bỏ qua
          }
        }
        
      } catch (error) {
        // console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (scheduleId) {
      fetchData();
    }
  }, [scheduleId]);

  // Socket connection for real-time seat holding
  useEffect(() => {
    if (!socketConnected || !scheduleId) {
      return;
    }

    // Setup seat listeners
    setupSeatListeners(
      // onSeatHoldUpdate
      (data: any) => {
        if (data.schedule_id === Number(scheduleId)) {
          setHoldingSeats(prev => [...prev, ...data.seatIds]);
        }
      },
      // onSeatCancelHoldUpdate
      (data: any) => {
        if (data.schedule_id === Number(scheduleId)) {
          setHoldingSeats(prev => prev.filter(id => !data.seatIds.includes(id)));
        }
      },
      // onSeatBookedUpdate
      (data: any) => {
        if (data.schedule_id === Number(scheduleId)) {
          setBookedSeats(prev => [...prev, ...data.seatIds]);
          // Update seats with new booked status
          setSeats(prev => prev.map(seat => ({
            ...seat,
            status: bookedSeats.includes(seat.id) || data.seatIds.includes(seat.id) ? "occupied" : "available"
          })));
        }
      }
    );

    return () => {
    };
  }, [socketConnected, scheduleId, setupSeatListeners, bookedSeats]);

  // Cleanup navigation flags on component mount
  useEffect(() => {
    // Clear navigation flags when component mounts
    window.isNavigatingToSeats = false;
    window.isNavigatingToCombo = false;
    window.isNavigatingToPayment = false;
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    });
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const handleSeatClick = (seat: any) => {
    // Chỉ chặn reserved và occupied
    if (seat.status === "reserved" || seat.status === "occupied") {
      alert(`This seat is ${seat.status}. Please choose another seat.`);
      return;
    }
    
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id);
      if (isSelected) {
        return prev.filter(s => s.id !== seat.id);
      } else {
        return [...prev, {
          id: seat.id,
          row: seat.row,
          column: seat.column,
          audience_type: audienceTypes[seat.id] || "adult",
          price: parseInt(seat.seat_type?.seat_type_price || "45000"),
          seat_type_id: seat.seat_type?.id
        }];
      }
    });
  };

  const handleAudienceTypeChange = (seatId: string, type: string) => {
    setAudienceTypes(prev => ({
      ...prev,
      [seatId]: type
    }));
    
    // Update selected seats with new audience type
    setSelectedSeats(prev => prev.map(seat => 
      seat.id === seatId ? { ...seat, audience_type: type } : seat
    ));
  };

  const handleAddToCart = async () => {
    
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }
    
    if (processingSeats) {
      return; // Prevent multiple clicks
    }
    
    try {
      setProcessingSeats(true);
      
      // Hold selected seats via socket (like desktop)
      const seatIds = selectedSeats.map(seat => seat.id);
      
      // Connect socket if not connected
      if (!socketService.getConnectionStatus()) {
        socketService.connect();
      }
      
      // Join schedule room
      socketService.joinSchedule(Number(scheduleId));
      
      // Hold seats
      const holdSuccess = socketService.holdSeats(Number(scheduleId), seatIds);
      
      if (!holdSuccess) {
        throw new Error("Failed to hold seats via socket");
      }
      
      // Store selected seats in localStorage
      localStorage.setItem("selectedSeats", JSON.stringify(selectedSeats));
      localStorage.setItem("selectedSchedule", JSON.stringify(schedule));
      
      // Set flag to allow navigation to combo page
      window.isNavigatingToCombo = true;
      
      // Navigate to combo selection
      const comboUrl = `/mobile/combo/${scheduleId}`;
      
      // Force navigation
      window.location.href = comboUrl;
    } catch (error) {
      // console.error("❌ Error holding seats:", error);
      alert("Failed to hold seats. Please try again.");
    } finally {
      setProcessingSeats(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-white">Loading seats...</p>
        </div>
      </div>
    );
  }

  if (!schedule) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Info className="h-16 w-16 text-pink-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Schedule Not Found</h2>
          <p className="text-gray-400 mb-4">The schedule you're looking for doesn't exist</p>
          <button 
            onClick={() => router.push('/mobile/movies')}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg"
          >
            <ArrowLeft className="h-4 w-4 mr-2 inline" />
            Back to Movies
          </button>
        </div>
      </div>
    );
  }

  if (seats.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Info className="h-16 w-16 text-pink-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">No Seats Available</h2>
          <p className="text-gray-400 mb-4">No seats found for this schedule</p>
          <button 
            onClick={() => router.back()}
            className="px-4 py-2 bg-pink-600 text-white rounded-lg"
          >
            <ArrowLeft className="h-4 w-4 mr-2 inline" />
            Back to Schedule
          </button>
        </div>
      </div>
    );
  }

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

    // VIP seats - Amber theme
    if (typeName.includes("vip")) {
      return {
        baseColor: "text-amber-500",
        baseFill: "#F59E0B",
        borderColor: "border-amber-400",
        bgGradient: "from-amber-500/10 to-amber-600/10",
        typeName: seatType.seat_type_name,
        price,
      };
    }

    // Couple seats - Purple theme
    if (typeName.includes("couple") || typeName.includes("đôi")) {
      return {
        baseColor: "text-purple-500",
        baseFill: "#A855F7",
        borderColor: "border-purple-400",
        bgGradient: "from-purple-500/10 to-purple-600/10",
        typeName: seatType.seat_type_name,
        price,
      };
    }

    // Deluxe seats - Gray theme
    if (typeName.includes("deluxe")) {
      return {
        baseColor: "text-gray-500",
        baseFill: "#6B7280",
        borderColor: "border-gray-400",
        bgGradient: "from-gray-500/10 to-gray-600/10",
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

    // Standard seats - Blue theme
    return {
      baseColor: "text-blue-500",
      baseFill: "#3B82F6",
      borderColor: "border-blue-400",
      bgGradient: "from-blue-500/10 to-blue-600/10",
      typeName: seatType.seat_type_name,
      price,
    };
  };

  const renderSeat = (seat: any) => {
    const isSelected = selectedSeats.some(s => s.id === seat.id);
    const isHolding = holdingSeats.includes(seat.id);
    const seatStatus = seat.status;
    // Nếu ghế đang bị hold thì disable và đổi màu vàng
    const isDisabled = seatStatus === "occupied" || seatStatus === "reserved" || isHolding;

    const seatTypeStyle = getSeatTypeStyle(seat.seat_type);

    // Seat color represents STATUS
    let iconColor = "text-emerald-500"; // Available (default)
    let fillColor = "#10B981";

    // Status-based styling for main seat
    if (seatStatus === "occupied") {
      iconColor = "text-red-500"; // Red for occupied
      fillColor = "#DC2626";
    } else if (seatStatus === "reserved") {
      iconColor = "text-amber-600"; // Amber for reserved
      fillColor = "#D97706";
    } else if (isHolding) {
      iconColor = "text-yellow-400";
      fillColor = "#FACC15";
    } else if (isSelected) {
      iconColor = "text-blue-500"; // Blue for selected
      fillColor = "#3B82F6";
    }

    return (
      <button
        key={seat.id}
        onClick={() => handleSeatClick(seat)}
        disabled={isDisabled}
        className={`w-8 h-8 rounded-lg transition-all duration-200 relative ${
          isDisabled ? 'cursor-not-allowed opacity-75' : 'hover:scale-105'
        }`}
        title={isHolding ? 'Đang được giữ' : `${seat.row}${seat.column} - ${seatTypeStyle.typeName} - ${seatTypeStyle.price} VND`}
      >
        <SeatIcon
          className={`w-8 h-8 ${iconColor} drop-shadow-sm transition-all duration-300`}
          fill={fillColor}
        />

        {/* Seat type indicator */}
        <div
          className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-white`}
          style={{ backgroundColor: seatTypeStyle.baseFill }}
        />
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden mobile-container">
      {/* Header with Back Button */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-white hover:text-pink-400 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm font-medium">Back</span>
        </button>
        
        <button
          onClick={() => router.push('/')}
          className="text-white hover:text-pink-400"
        >
          <h1 className="text-white font-bold text-lg">T/XCINÉ</h1>
        </button>
        
        <div className="w-20"></div> {/* Spacer for centering */}
      </div>

      {/* Main Content */}
      <div className="pt-16 pb-32">
        {/* Movie & Schedule Info */}
        <div className="px-4 py-2 bg-black/50 border-b border-pink-900/30">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-bold text-white">{schedule.movie?.name}</h2>
              <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                <Calendar className="h-3 w-3" />
                <span>{formatDate(schedule.start_movie_time)}</span>
                <Clock className="h-3 w-3 ml-2" />
                <span>{formatTime(schedule.start_movie_time)}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Room</p>
              <p className="text-sm font-semibold text-white">{schedule.cinemaRoom?.name}</p>
            </div>
          </div>
        </div>

        {/* Seat Map Area */}
        <div className="px-4 py-6">
          {/* Screen with curved design and lighting effects */}
          <div className="relative mb-12">
            {/* Screen glow effect */}
            <div className="absolute inset-x-0 top-0 h-32 w-full bg-gradient-to-b from-pink-500/20 via-pink-400/10 to-transparent blur-2xl"></div>
            
            {/* Curved screen */}
            <div className="relative h-20 mb-8">
              {/* Screen shadow/glow */}
              <div className="absolute inset-x-0 top-1/2 h-16 w-full bg-gradient-to-t from-pink-900/30 via-pink-800/20 to-transparent blur-xl"></div>
              
              {/* Main curved screen */}
              <div className="absolute inset-x-0 top-0 h-20 w-full">
                {/* Curved screen border */}
                <div className="absolute inset-x-0 top-0 h-20 w-full border-b-4 border-pink-500/60 rounded-b-[100px] bg-gradient-to-b from-pink-900/40 via-pink-800/30 to-transparent shadow-2xl shadow-pink-500/30"></div>
                
                {/* Screen inner glow */}
                <div className="absolute inset-x-2 top-2 h-16 w-[calc(100%-1rem)] bg-gradient-to-b from-pink-400/20 via-pink-300/10 to-transparent rounded-b-[80px]"></div>
                
                {/* Screen text with glow */}
                <div className="absolute inset-x-0 top-1/2 transform -translate-y-1/2 text-center">
                  <p className="text-base font-bold text-pink-400 tracking-[0.3em] drop-shadow-lg drop-shadow-pink-500/50">
                    SCREEN
                  </p>
                </div>
              </div>
            </div>
            
            {/* Light beam effect from screen to seats */}
            <div className="absolute inset-x-0 top-20 h-32 w-full bg-gradient-to-b from-pink-500/10 via-pink-400/5 to-transparent blur-sm"></div>
            
            {/* Additional light rays */}
            <div className="absolute inset-x-0 top-16 h-24 w-full">
              <div className="absolute left-1/4 top-0 h-24 w-1 bg-gradient-to-b from-pink-400/20 to-transparent blur-sm"></div>
              <div className="absolute left-1/2 top-0 h-24 w-1 bg-gradient-to-b from-pink-400/30 to-transparent blur-sm"></div>
              <div className="absolute left-3/4 top-0 h-24 w-1 bg-gradient-to-b from-pink-400/20 to-transparent blur-sm"></div>
            </div>
          </div>

          {/* Seat Grid */}
          <div className="flex justify-center">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Block */}
              <div className="space-y-2">
                {seats.filter(seat => parseInt(seat.column) <= 6).map((seat) => renderSeat(seat))}
              </div>

              {/* Right Block */}
              <div className="space-y-2">
                {seats.filter(seat => parseInt(seat.column) > 6).map((seat) => renderSeat(seat))}
              </div>
            </div>
          </div>

          {/* Enhanced Seat Legend */}
          <div className="mt-8 space-y-4">
            {/* Status Legend */}
            <div className="flex justify-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <SeatIcon className="w-6 h-6 text-emerald-500" fill="#10B981" />
                </div>
                <span className="text-gray-300">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <SeatIcon className="w-6 h-6 text-blue-500" fill="#3B82F6" />
                </div>
                <span className="text-gray-300">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <SeatIcon className="w-6 h-6 text-amber-600" fill="#D97706" />
                </div>
                <span className="text-gray-300">Reserved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center">
                  <SeatIcon className="w-6 h-6 text-red-500" fill="#DC2626" />
                </div>
                <span className="text-gray-300">Occupied</span>
              </div>
            </div>
            
            {/* Type Legend */}
            <div className="flex justify-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center relative">
                  <SeatIcon className="w-6 h-6 text-blue-500" fill="#3B82F6" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full border-2 border-gray-800" style={{ backgroundColor: "#3B82F6" }}></div>
                </div>
                <span className="text-gray-300">Regular</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center relative">
                  <SeatIcon className="w-6 h-6 text-purple-500" fill="#A855F7" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full border-2 border-gray-800" style={{ backgroundColor: "#A855F7" }}></div>
                </div>
                <span className="text-gray-300">Couple</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center relative">
                  <SeatIcon className="w-6 h-6 text-amber-500" fill="#F59E0B" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full border-2 border-gray-800" style={{ backgroundColor: "#F59E0B" }}></div>
                </div>
                <span className="text-gray-300">VIP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 flex items-center justify-center relative">
                  <SeatIcon className="w-6 h-6 text-pink-500" fill="#EC4899" />
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full border-2 border-gray-800" style={{ backgroundColor: "#EC4899" }}></div>
                </div>
                <span className="text-gray-300">Child</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Booking Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 p-4 z-30">
        <div className="relative max-w-[100vw] mx-auto">
          {/* Dark Card Panel */}
          <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700 shadow-2xl w-full">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-3 overflow-x-hidden">
                {/* Date & Time */}
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="min-w-8 w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Calendar className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm text-white font-medium truncate">
                    {formatDate(schedule.start_movie_time)} • {formatTime(schedule.start_movie_time)}
                  </span>
                </div>
                
                {/* Section & Seats */}
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="min-w-8 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm text-white font-medium truncate">
                    {schedule.cinemaRoom?.name} • {selectedSeats.map(s => `${s.row}${s.column}`).join(', ') || 'No seats selected'}
                  </span>
                </div>
                
                {/* Total Price */}
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="min-w-8 w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <ShoppingBag className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-bold text-white truncate">
                    Total: {selectedSeats.reduce((total, seat) => total + (seat.price || 0), 0).toLocaleString()} ₫
                  </span>
                </div>
              </div>
              
              {/* Circular BUY Button */}
              <div className="relative ml-4">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleAddToCart();
                  }}
                  disabled={selectedSeats.length === 0 || processingSeats}
                  className={`w-16 h-16 rounded-full font-bold text-white transition-all duration-300 relative z-10 ${
                    selectedSeats.length > 0 && !processingSeats
                      ? 'bg-purple-600 shadow-lg shadow-purple-500/50 hover:bg-purple-700 hover:scale-105'
                      : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {processingSeats ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-white mx-auto"></div>
                  ) : (
                    'BUY'
                  )}
                </button>
                {/* Glow effect */}
                {selectedSeats.length > 0 && (
                  <div className="absolute inset-0 w-16 h-16 rounded-full bg-purple-400/30 blur-lg animate-pulse z-0"></div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}