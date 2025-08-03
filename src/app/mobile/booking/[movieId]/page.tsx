"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Users, Ticket, Star, Heart, Crown, Clock as ClockIcon, Info } from "lucide-react";
import { movieApi } from "@/api/modules/movies";
import { schedulesApi } from "@/api/modules/schedules";
import { seatsApi } from "@/api/modules/seats";
import { useSocket } from "@/hooks/features/use-socket";

// Seat Types with enhanced UI representation
const SEAT_TYPES = {
  REGULAR: { name: "Regular", color: "bg-white", border: "border-gray-300", icon: null },
  VIP: { name: "VIP", color: "bg-yellow-100", border: "border-yellow-400", icon: Crown },
  COUPLE: { name: "Couple", color: "bg-pink-100", border: "border-pink-400", icon: Heart },
  CHILD: { name: "Child", color: "bg-green-100", border: "border-green-400", icon: null }
};

// Seat Status with smart logic
const SEAT_STATUS = {
  AVAILABLE: { name: "Available", color: "bg-white", text: "text-gray-800" },
  RESERVED: { name: "Reserved", color: "bg-gray-500", text: "text-white" },
  OCCUPIED: { name: "Occupied", color: "bg-gray-600", text: "text-white" },
  SELECTED: { name: "Selected", color: "bg-blue-500", text: "text-white" },
  HELD: { name: "Held", color: "bg-yellow-200", text: "text-yellow-800" }
};

export default function MobileBookingPage() {
  const params = useParams();
  const router = useRouter();
  const movieId = params.movieId as string;
  
  const [movie, setMovie] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [seats, setSeats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [timeSlotsByDate, setTimeSlotsByDate] = useState<Record<string, any[]>>({});
  const [holdingSeats, setHoldingSeats] = useState<string[]>([]);
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [isSeatAnimating, setIsSeatAnimating] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Refs for zoom and pan
  const seatMapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Socket for real-time seat updates
  const { socketConnected, setupSeatListeners } = useSocket();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log("🎬 Fetching data for movie ID:", movieId);
        
        // Fetch movie details
        const movieData = await movieApi.getMovieById(Number(movieId));
        console.log("📽️ Movie data:", movieData);
        setMovie(movieData);
        
        // Fetch schedules
        const schedulesData = await schedulesApi.getAllUser();
        console.log("📅 All schedules:", schedulesData);
        
        // Filter schedules for this movie
        const movieSchedules = schedulesData.filter(
          (schedule: any) => {
            const movieMatch = schedule.movie_id === Number(movieId) || 
                              (schedule.movie && schedule.movie.id === Number(movieId));
            const isActive = !schedule.is_deleted;
            return movieMatch && isActive;
          }
        );
        
        console.log(`🎬 Found ${movieSchedules.length} schedules for movie ${movieId}`);
        setSchedules(movieSchedules);

        // Extract unique dates from schedules
        const dateMap: Record<string, any[]> = {};
        const uniqueDates: string[] = [];

        movieSchedules.forEach((schedule: any) => {
          const date = new Date(schedule.start_movie_time);
          const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD
          
          if (!dateMap[dateString]) {
            dateMap[dateString] = [];
            uniqueDates.push(dateString);
          }
          
          dateMap[dateString].push(schedule);
        });

        // Sort dates chronologically
        uniqueDates.sort();
        setAvailableDates(uniqueDates);
        setTimeSlotsByDate(dateMap);

        // Auto-select first date if available
        if (uniqueDates.length > 0) {
          setSelectedDate(uniqueDates[0]);
        }
        
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchData();
    }
  }, [movieId]);

  // Fetch seats when date and time are selected
  useEffect(() => {
    const fetchSeats = async () => {
      if (!selectedDate || !selectedTime) return;
      
      try {
        console.log("🪑 Fetching seats for schedule:", selectedTime);
        const responseData: any = await seatsApi.getScheduleSeats(Number(selectedTime));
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

        // Transform seats data with enhanced type detection
        const transformedSeats = seatData
          .map((apiSeat: any) => {
            if (!apiSeat || !apiSeat.seat) {
              console.error("Invalid seat data from API:", apiSeat);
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
        console.error("❌ Error fetching seats:", error);
      }
    };

    fetchSeats();
  }, [selectedDate, selectedTime]);

  // Socket connection for real-time seat holding
  useEffect(() => {
    if (!socketConnected || !selectedTime) {
      console.log("🔌 Socket not connected or no selectedTime");
      return;
    }

    console.log("🔌 Setting up socket listeners for schedule:", selectedTime);

    // Setup seat listeners
    setupSeatListeners(
      // onSeatHoldUpdate
      (data: any) => {
        console.log("🔒 Seat hold update:", data);
        if (data.schedule_id === Number(selectedTime)) {
          setHoldingSeats(prev => [...prev, ...data.seatIds]);
        }
      },
      // onSeatCancelHoldUpdate
      (data: any) => {
        console.log("🔓 Seat cancel hold update:", data);
        if (data.schedule_id === Number(selectedTime)) {
          setHoldingSeats(prev => prev.filter(id => !data.seatIds.includes(id)));
        }
      },
      // onSeatBookedUpdate
      (data: any) => {
        console.log("📋 Seat booked update:", data);
        if (data.schedule_id === Number(selectedTime)) {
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
  }, [socketConnected, selectedTime, setupSeatListeners, bookedSeats]);

  // Group seats by rows for 2D array layout
  const getSeatsByRows = () => {
    const rows: Record<string, any[]> = {};
    seats.forEach(seat => {
      if (!rows[seat.row]) {
        rows[seat.row] = [];
      }
      rows[seat.row].push(seat);
    });
    
    // Sort seats within each row by column
    Object.keys(rows).forEach(row => {
      rows[row].sort((a, b) => a.column - b.column);
    });
    
    return rows;
  };

  // Smart seat selection logic
  const handleSeatClick = (seat: any) => {
    if (seat.status === "occupied" || seat.status === "reserved") {
      alert(`This seat is ${seat.status}. Please choose another seat.`);
      return;
    }
    
    if (holdingSeats.includes(seat.id)) {
      alert("This seat is currently being held by another user. Please wait or choose another seat.");
      return;
    }
    
    setIsSeatAnimating(true);
    console.log("🖱️ Seat clicked:", seat.id);
    
    setSelectedSeats(prev => {
      const isSelected = prev.some(s => s.id === seat.id);
      
      if (isSelected) {
        console.log("➖ Deselecting seat:", seat.id);
        return prev.filter(s => s.id !== seat.id);
      } else {
        console.log("➕ Selecting seat:", seat.id);
        
        // Handle couple seats - auto-select both if it's a couple seat
        if (seat.is_couple) {
          // Find the paired seat (next column)
          const pairedSeat = seats.find(s => 
            s.row === seat.row && 
            s.column === seat.column + 1 && 
            s.is_couple
          );
          
          if (pairedSeat && pairedSeat.status === "available") {
            return [...prev, seat, pairedSeat];
          } else {
            alert("Couple seats must be booked together. The adjacent seat is not available.");
            return prev;
          }
        }
        
        return [...prev, {
          id: seat.id,
          row: seat.row,
          column: seat.column,
          price: parseInt(seat.seat_type?.seat_type_price || "45000"),
          seat_type_id: seat.seat_type?.id,
          seat_type_key: seat.seat_type_key
        }];
      }
    });

    // Reset animation after a short delay
    setTimeout(() => setIsSeatAnimating(false), 300);
  };

  // Zoom and pan handlers
  const handleZoom = (delta: number) => {
    setZoomLevel(prev => Math.max(0.5, Math.min(2, prev + delta * 0.1)));
  };

  const handlePanStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const point = 'touches' in e ? e.touches[0] : e;
    setDragStart({ x: point.clientX - panOffset.x, y: point.clientY - panOffset.y });
  };

  const handlePanMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const point = 'touches' in e ? e.touches[0] : e;
    setPanOffset({
      x: point.clientX - dragStart.x,
      y: point.clientY - dragStart.y
    });
  };

  const handlePanEnd = () => {
    setIsDragging(false);
  };

  const getSeatStyle = (seat: any) => {
    const type = SEAT_TYPES[seat.seat_type_key as keyof typeof SEAT_TYPES] || SEAT_TYPES.REGULAR;
    const status = SEAT_STATUS[seat.status.toUpperCase() as keyof typeof SEAT_STATUS] || SEAT_STATUS.AVAILABLE;
    
    let baseClasses = `${type.color} ${type.border} border-2`;
    
    if (selectedSeats.some(s => s.id === seat.id)) {
      baseClasses = "bg-blue-500 border-blue-600 shadow-lg shadow-blue-500/50";
    } else if (seat.status === "occupied") {
      baseClasses = "bg-gray-600 border-gray-700 cursor-not-allowed";
    } else if (seat.status === "reserved") {
      baseClasses = "bg-gray-500 border-gray-600 cursor-not-allowed";
    } else if (holdingSeats.includes(seat.id)) {
      baseClasses = "bg-yellow-200 border-yellow-400";
    }
    
    return baseClasses;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString("en-US", { month: "short" });
    return `${month} ${day.toString().padStart(2, '0')}`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setSelectedSeats([]);
  };

  const handleSelectTime = (schedule: any) => {
    setSelectedTime(schedule.id);
    setSelectedSeats([]);
  };

  const handleGetTicket = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }
    
    console.log("🎫 Getting tickets for seats:", selectedSeats);
    
    // Store selected data in localStorage
    localStorage.setItem("selectedSeats", JSON.stringify(selectedSeats));
    localStorage.setItem("selectedSchedule", JSON.stringify({
      id: selectedTime,
      movie: movie,
      date: selectedDate,
      time: selectedTime
    }));
    
    // Navigate to payment
    router.push(`/mobile/payment?scheduleId=${selectedTime}`);
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-white">Loading booking...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-white mb-2">Movie Not Found</h2>
          <p className="text-gray-400">The requested movie could not be found</p>
        </div>
      </div>
    );
  }

  const seatsByRows = getSeatsByRows();
  const rowKeys = Object.keys(seatsByRows).sort();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header with Back Button */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-white hover:text-blue-400 transition-colors duration-200"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        
        <h1 className="text-white font-bold text-lg">Book Tickets</h1>
        
        <button
          onClick={() => setShowLegend(!showLegend)}
          className="text-white hover:text-blue-400 transition-colors duration-200"
        >
          <Info className="h-5 w-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="pt-16 pb-32">
        {/* Semi-circular Movie Poster Section */}
        <div className="relative w-full h-72 overflow-hidden">
          <div className="absolute inset-0 rounded-b-[50px] overflow-hidden">
            <img
              src={movie.banner || movie.thumbnail || "https://via.placeholder.com/400x200?text=No+Image"}
              alt={movie.name}
              className="w-full h-full object-cover"
            />
            {/* Curved overlay effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent rounded-b-[50px]"></div>
          </div>
          {/* Movie info overlay */}
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex items-center gap-2 mb-2">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-yellow-400 text-sm font-medium">{movie.rating || "8.5"}</span>
            </div>
            <h2 className="text-white font-bold text-2xl drop-shadow-lg mb-1">{movie.name}</h2>
            <p className="text-gray-300 text-sm">{movie.duration || "120"} min • {movie.genre || "Action"}</p>
          </div>
        </div>

        {/* Circular Cinema Room Section */}
        <div className="px-4 py-6">
          {/* Screen with glow effect */}
          <div className="relative mb-6">
            <div className="h-1 bg-gradient-to-r from-gray-400 via-gray-300 to-gray-400 rounded-full shadow-sm"></div>
            <div className="text-center text-xs text-gray-300 mt-2 font-medium tracking-wider">SCREEN</div>
          </div>

          {/* Zoom Controls */}
          <div className="flex justify-center gap-4 mb-4">
            <button
              onClick={() => handleZoom(-0.1)}
              className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white hover:bg-gray-700"
            >
              -
            </button>
            <span className="text-white text-sm flex items-center">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => handleZoom(0.1)}
              className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white hover:bg-gray-700"
            >
              +
            </button>
          </div>

          {/* Circular Cinema Room with Zoom/Pan */}
          <div 
            ref={containerRef}
            className="bg-gray-900/80 backdrop-blur-sm rounded-[40px] p-6 mb-6 border border-gray-700/50 shadow-2xl overflow-hidden"
            onMouseDown={handlePanStart}
            onMouseMove={handlePanMove}
            onMouseUp={handlePanEnd}
            onMouseLeave={handlePanEnd}
            onTouchStart={handlePanStart}
            onTouchMove={handlePanMove}
            onTouchEnd={handlePanEnd}
          >
            {/* Scrollable seat area with zoom */}
            <div 
              ref={seatMapRef}
              className="overflow-auto max-h-96"
              style={{
                transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                transformOrigin: 'center',
                cursor: isDragging ? 'grabbing' : 'grab'
              }}
            >
              <div className="min-w-max mx-auto">
                {rowKeys.map((rowKey) => (
                  <div key={rowKey} className="flex items-center justify-center gap-2 mb-3">
                    {/* Row label */}
                    <div className="w-8 h-8 flex items-center justify-center text-xs text-gray-400 font-medium">
                      {rowKey}
                    </div>
                    
                    {/* Seats in this row */}
                    <div className="flex gap-2">
                      {seatsByRows[rowKey].map((seat) => {
                        const IconComponent = SEAT_TYPES[seat.seat_type_key as keyof typeof SEAT_TYPES]?.icon;
                        
                        return (
                          <button
                            key={seat.id}
                            onClick={() => handleSeatClick(seat)}
                            disabled={seat.status === "occupied" || seat.status === "reserved"}
                            className={`w-8 h-8 rounded-lg transition-all duration-300 transform hover:scale-110 active:scale-95 relative ${
                              getSeatStyle(seat)
                            } ${isSeatAnimating && selectedSeats.some(s => s.id === seat.id) ? 'animate-bounce' : ''}`}
                            title={`${seat.row}${seat.column} - ${seat.seat_type?.seat_type_name || 'Regular'} - ${seat.seat_type?.seat_type_price || 45000} ₫`}
                          >
                            {/* Seat icon with type indicator */}
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="w-5 h-5 bg-current rounded-sm shadow-sm"></div>
                              {IconComponent && (
                                <IconComponent className="absolute -top-1 -right-1 h-3 w-3 text-current" />
                              )}
                              {holdingSeats.includes(seat.id) && (
                                <ClockIcon className="absolute -top-1 -right-1 h-3 w-3 text-yellow-600" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Row label (right side) */}
                    <div className="w-8 h-8 flex items-center justify-center text-xs text-gray-400 font-medium">
                      {rowKey}
                    </div>
                  </div>
                ))}
                
                {/* Column numbers at bottom */}
                <div className="flex justify-center gap-2 mt-4">
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="w-8 h-8 flex items-center justify-center text-xs text-gray-400 font-medium">
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Seat Legend */}
          <div className="flex justify-center gap-4 text-xs mb-8 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-white shadow-sm"></div>
              <span className="text-gray-300 font-medium">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-gray-500 shadow-sm"></div>
              <span className="text-gray-300 font-medium">Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500 shadow-sm"></div>
              <span className="text-gray-300 font-medium">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-200 shadow-sm"></div>
              <span className="text-gray-300 font-medium">Held</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-100 border-2 border-yellow-400 shadow-sm"></div>
              <span className="text-gray-300 font-medium">VIP</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-pink-100 border-2 border-pink-400 shadow-sm"></div>
              <span className="text-gray-300 font-medium">Couple</span>
            </div>
          </div>

          {/* Date Selection with smooth animations */}
          <div className="mb-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Select Date
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {availableDates.map((date) => (
                <button
                  key={date}
                  onClick={() => handleSelectDate(date)}
                  className={`flex-shrink-0 px-6 py-4 rounded-xl text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    selectedDate === date
                      ? 'bg-blue-600 text-white border-2 border-blue-400 shadow-lg shadow-blue-500/25'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border-2 border-transparent'
                  }`}
                >
                  {formatDate(date)}
                </button>
              ))}
            </div>
          </div>

          {/* Time Selection with smooth animations */}
          {selectedDate && timeSlotsByDate[selectedDate] && (
            <div className="mb-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Select Time
              </h3>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {timeSlotsByDate[selectedDate].map((schedule) => (
                  <button
                    key={schedule.id}
                    onClick={() => handleSelectTime(schedule)}
                    className={`flex-shrink-0 px-6 py-4 rounded-xl text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                      selectedTime === schedule.id
                        ? 'bg-blue-600 text-white border-2 border-blue-400 shadow-lg shadow-blue-500/25'
                        : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border-2 border-transparent'
                    }`}
                  >
                    {formatTime(schedule.start_movie_time)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Bottom Purchase Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm p-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Ticket className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-lg">
                {selectedSeats.length > 0 
                  ? selectedSeats.map(seat => {
                      const originalSeat = seats.find(s => s.id === seat.id);
                      const seatTypeName = originalSeat?.seat_type?.seat_type_name || "Regular";
                      return `${seat.row}${seat.column} (${seatTypeName})`;
                    }).join(", ")
                  : "No seats selected"
                }
              </div>
              <div className="text-gray-400 text-xs">
                {selectedSeats.length} {selectedSeats.length === 1 ? 'Ticket' : 'Tickets'} selected
              </div>
            </div>
          </div>
          
          <button
            onClick={handleGetTicket}
            disabled={selectedSeats.length === 0}
            className={`px-8 py-4 rounded-xl font-bold text-white transition-all duration-300 transform hover:scale-105 active:scale-95 ${
              selectedSeats.length > 0
                ? 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/25'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            Get a ticket
          </button>
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
} 