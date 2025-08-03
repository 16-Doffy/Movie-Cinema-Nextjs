"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, ShoppingBag, Info, Users } from "lucide-react";
import { schedulesApi } from "@/api/modules/schedules";
import { seatsApi } from "@/api/modules/seats";
import { useSocket } from "@/hooks/features/use-socket";
import { SeatSelection } from "@/components/admin/employee-booking/SeatSelection";
import { SeatLegend } from "@/components/admin/employee-booking/server/SeatLegend";
import { socketService } from "@/lib/socket";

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log("🎬 Fetching schedule data for ID:", scheduleId);
        
        // Fetch schedule details
        const scheduleData = await schedulesApi.getById(Number(scheduleId));
        console.log("📅 Schedule data:", scheduleData);
        setSchedule(scheduleData);
        
        // Fetch seats for this schedule (same as desktop)
        console.log("🪑 Fetching seats for schedule:", scheduleId);
        const responseData: any = await seatsApi.getScheduleSeats(Number(scheduleId));
        console.log("🪑 Seats data:", responseData);
        
        const seatData = Array.isArray(responseData) ? responseData : responseData.data || [];
        
        if (!Array.isArray(seatData)) {
          console.error("Seats data is not an array:", responseData);
          setSeats([]);
          return;
        }

        const mapStatus = (status: number) => {
          switch (status) {
            case 1: return "available";
            case 2: return "reserved";
            case 3: return "occupied";
            default: return "available";
          }
        };

        // Transform seats data to match desktop SeatSelection component format
        const transformedSeats = seatData
          .map((apiSeat: any) => {
            if (!apiSeat || !apiSeat.seat) {
              console.error("Invalid seat data from API:", apiSeat);
              return null;
            }
            return {
              id: apiSeat.seat.id,
              row: apiSeat.seat.seat_row,
              column: apiSeat.seat.seat_column,
              status: mapStatus(apiSeat.status),
              seat_type: apiSeat.seat.seatType,
              price: apiSeat.seat.seatType?.seat_type_price || 45000
            };
          })
          .filter(Boolean);
        
        console.log("🎯 Transformed seats:", transformedSeats);
        setSeats(transformedSeats);
        
        // Extract booked seat IDs for socket updates
        const bookedSeatIds = seatData
          .filter((seat: any) => seat.status === 2 || seat.status === 3)
          .map((seat: any) => seat.seat?.id)
          .filter(Boolean);
        console.log("🚫 Booked seat IDs:", bookedSeatIds);
        setBookedSeats(bookedSeatIds);
        
      } catch (error) {
        console.error("❌ Error fetching data:", error);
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
      console.log("🔌 Socket not connected or no scheduleId");
      return;
    }

    console.log("🔌 Setting up socket listeners for schedule:", scheduleId);

    // Setup seat listeners
    setupSeatListeners(
      // onSeatHoldUpdate
      (data: any) => {
        console.log("🔒 Seat hold update:", data);
        if (data.schedule_id === Number(scheduleId)) {
          setHoldingSeats(prev => [...prev, ...data.seatIds]);
        }
      },
      // onSeatCancelHoldUpdate
      (data: any) => {
        console.log("🔓 Seat cancel hold update:", data);
        if (data.schedule_id === Number(scheduleId)) {
          setHoldingSeats(prev => prev.filter(id => !data.seatIds.includes(id)));
        }
      },
      // onSeatBookedUpdate
      (data: any) => {
        console.log("📋 Seat booked update:", data);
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
      console.log("🔌 Cleaning up socket listeners");
    };
  }, [socketConnected, scheduleId, setupSeatListeners, bookedSeats]);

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
    
    console.log("🖱️ Seat clicked:", seat.id);
    
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id);
      if (isSelected) {
        console.log("➖ Deselecting seat:", seat.id);
        return prev.filter(s => s.id !== seat.id);
      } else {
        console.log("➕ Selecting seat:", seat.id);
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
    console.log("🛒 Adding seats to cart:", selectedSeats);
    console.log("🎬 Schedule ID:", scheduleId);
    console.log("🎬 Schedule data:", schedule);
    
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
      console.log("🔒 Holding seats via socket...");
      const seatIds = selectedSeats.map(seat => seat.id);
      
      // Connect socket if not connected
      if (!socketService.getConnectionStatus()) {
        console.log("🔌 Connecting socket...");
        socketService.connect();
      }
      
      // Join schedule room
      socketService.joinSchedule(Number(scheduleId));
      
      // Hold seats
      const holdSuccess = socketService.holdSeats(Number(scheduleId), seatIds);
      
      if (!holdSuccess) {
        throw new Error("Failed to hold seats via socket");
      }
      
      console.log("✅ Seats held successfully via socket");
      
      // Store selected seats in localStorage
      console.log("💾 Storing seats in localStorage...");
      localStorage.setItem("selectedSeats", JSON.stringify(selectedSeats));
      localStorage.setItem("selectedSchedule", JSON.stringify(schedule));
      console.log("✅ Seats stored successfully");
      
      // Navigate to combo selection
      const comboUrl = `/mobile/combo/${scheduleId}`;
      console.log("🔄 Navigating to:", comboUrl);
      
      // Force navigation
      window.location.href = comboUrl;
    } catch (error) {
      console.error("❌ Error holding seats:", error);
      alert("Failed to hold seats. Please try again.");
    } finally {
      setProcessingSeats(false);
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  console.log("🎬 Current state:", {
    seats: seats.length,
    selectedSeats: selectedSeats.length,
    bookedSeats: bookedSeats.length,
    holdingSeats: holdingSeats.length,
    socketConnected
  });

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

  const getSeatType = (seat: any) => {
    const seatTypeName = seat.seat_type?.seat_type_name?.toLowerCase() || "";
    
    if (seatTypeName.includes("couple") || seatTypeName.includes("đôi") || seatTypeName.includes("double")) {
      return "couple";
    }
    if (seatTypeName.includes("vip") || seatTypeName.includes("premium")) {
      return "vip";
    }
    if (seatTypeName.includes("child") || seatTypeName.includes("kid")) {
      return "child";
    }
    return "regular";
  };

  const getSeatStatus = (seat: any) => {
    if (selectedSeats.some(s => s.id === seat.id)) return "selected";
    if (seat.status === "occupied") return "occupied";
    if (seat.status === "reserved") return "reserved";
    return "available";
  };

  const getSeatColor = (seat: any) => {
    const status = getSeatStatus(seat);
    const type = getSeatType(seat);
    
    // Status-based colors
    switch (status) {
      case "selected":
        return "bg-blue-400 shadow-lg shadow-blue-400/50";
      case "occupied":
        return "bg-red-500";
      case "reserved":
        return "bg-pink-500";
      default:
        // Type-based colors for available seats
        switch (type) {
          case "couple":
            return "bg-purple-400";
          case "vip":
            return "bg-yellow-400";
          case "child":
            return "bg-green-400";
          default:
            return "bg-white hover:bg-gray-200";
        }
    }
  };

  // Group seats by rows for 3D layout
  const seatsByRows = seats.reduce((acc: Record<string, any[]>, seat: any) => {
    const row = seat.row;
    if (!acc[row]) acc[row] = [];
    acc[row].push(seat);
    return acc;
  }, {});

  // Sort rows and seats within rows
  const sortedRows = Object.keys(seatsByRows).sort();
  sortedRows.forEach(row => {
    seatsByRows[row].sort((a, b) => parseInt(a.column) - parseInt(b.column));
  });

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header with Back Button */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-white hover:text-pink-400 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm font-medium">Home</span>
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
          {/* Screen */}
          <div className="relative mb-8">
            <div className="h-1 bg-gradient-to-r from-pink-400 via-pink-500 to-pink-400 rounded-full shadow-lg shadow-pink-500/50"></div>
            <div className="text-center text-xs text-pink-400 mt-2 font-medium">SCREEN</div>
          </div>

          {/* Seat Grid - Original Design */}
          <div className="flex justify-center">
            <div className="grid grid-cols-2 gap-8">
              {/* Left Block */}
              <div className="space-y-2">
                {seats.filter(seat => parseInt(seat.column) <= 6).map((seat) => (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.status === "occupied" || seat.status === "reserved"}
                    className={`w-8 h-8 rounded-lg transition-all duration-200 relative ${
                      getSeatColor(seat)
                    }`}
                    title={`${seat.row}${seat.column} - ${seat.seat_type?.seat_type_name || 'Regular'} - ${seat.seat_type?.seat_type_price || 45000} ₫`}
                  >
                    {/* Seat type indicator */}
                    {getSeatType(seat) === "couple" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-600 rounded-full border border-white"></div>
                    )}
                    {getSeatType(seat) === "vip" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-600 rounded-full border border-white"></div>
                    )}
                    {getSeatType(seat) === "child" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-600 rounded-full border border-white"></div>
                    )}
                  </button>
                ))}
              </div>

              {/* Right Block */}
              <div className="space-y-2">
                {seats.filter(seat => parseInt(seat.column) > 6).map((seat) => (
                  <button
                    key={seat.id}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.status === "occupied" || seat.status === "reserved"}
                    className={`w-8 h-8 rounded-lg transition-all duration-200 relative ${
                      getSeatColor(seat)
                    }`}
                    title={`${seat.row}${seat.column} - ${seat.seat_type?.seat_type_name || 'Regular'} - ${seat.seat_type?.seat_type_price || 45000} ₫`}
                  >
                    {/* Seat type indicator */}
                    {getSeatType(seat) === "couple" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-purple-600 rounded-full border border-white"></div>
                    )}
                    {getSeatType(seat) === "vip" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-600 rounded-full border border-white"></div>
                    )}
                    {getSeatType(seat) === "child" && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-600 rounded-full border border-white"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Seat Legend */}
          <div className="mt-8 space-y-4">
            {/* Status Legend */}
            <div className="flex justify-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-white"></div>
                <span className="text-gray-300">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-blue-400"></div>
                <span className="text-gray-300">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-pink-500"></div>
                <span className="text-gray-300">Reserved</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-red-500"></div>
                <span className="text-gray-300">Occupied</span>
              </div>
            </div>
            
            {/* Type Legend */}
            <div className="flex justify-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-white relative">
                  <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-gray-600 rounded-full"></div>
                </div>
                <span className="text-gray-300">Regular</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-purple-400 relative">
                  <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-purple-600 rounded-full"></div>
                </div>
                <span className="text-gray-300">Couple</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-yellow-400 relative">
                  <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-yellow-600 rounded-full"></div>
                </div>
                <span className="text-gray-300">VIP</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-lg bg-green-400 relative">
                  <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-green-600 rounded-full"></div>
                </div>
                <span className="text-gray-300">Child</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Booking Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 p-4">
        <div className="relative">
          {/* Dark Card Panel */}
          <div className="bg-gray-800 rounded-2xl p-4 border border-gray-700 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex-1 space-y-3">
                {/* Date & Time */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm text-white font-medium">
                    {formatDate(schedule.start_movie_time)} • {formatTime(schedule.start_movie_time)}
                  </span>
                </div>
                
                {/* Section & Seats */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <ShoppingBag className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm text-white font-medium">
                    {schedule.cinemaRoom?.name} • {selectedSeats.map(s => `${s.row}${s.column}`).join(', ') || 'No seats selected'}
                  </span>
                </div>
                
                {/* Total Price */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                    <ShoppingBag className="h-4 w-4 text-white" />
                  </div>
                  <span className="text-sm font-bold text-white">
                    Total: {selectedSeats.reduce((total, seat) => total + (seat.price || 0), 0).toLocaleString()} ₫
                  </span>
                </div>
              </div>
              
              {/* Circular BUY Button */}
              <div className="relative ml-4">
                <button
                  onClick={handleAddToCart}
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