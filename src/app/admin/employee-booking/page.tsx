"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Film,
  MapPin,
  RefreshCw,
  ShoppingCart,
  Ticket,
  Users,
} from "lucide-react";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { useEmployeeBooking } from "@/hooks/features";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";
import { OrphanSeatWarning } from "@/components/admin/orphan-seat-warning";
import { socketService } from "@/lib/socket";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingSeatType,
  EmployeeBookingSeat,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
} from "@/types";

// Custom Cinema Seat Icon Component
const ChairIcon = ({
  className,
  fill,
}: {
  className?: string;
  fill?: string;
}) => (
  <svg
    viewBox="0 0 32 32"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Seat Base */}
    <path
      d="M5 18H27C28.1046 18 29 18.8954 29 20V22C29 23.1046 28.1046 24 27 24H26V27C26 27.5523 25.5523 28 25 28C24.4477 28 24 27.5523 24 27V24H8V27C8 27.5523 7.55228 28 7 28C6.44772 28 6 27.5523 6 27V24H5C3.89543 24 3 23.1046 3 22V20C3 18.8954 3.89543 18 5 18Z"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.8"
    />

    {/* Backrest */}
    <path
      d="M7 18V8C7 5.79086 8.79086 4 11 4H21C23.2091 4 25 5.79086 25 8V18"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.8"
      strokeLinecap="round"
    />

    {/* Armrests */}
    <ellipse
      cx="6"
      cy="20"
      rx="2"
      ry="3"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.5"
    />
    <ellipse
      cx="26"
      cy="20"
      rx="2"
      ry="3"
      fill={fill || "currentColor"}
      stroke="currentColor"
      strokeWidth="0.5"
    />

    {/* Seat Cushion Detail */}
    <path
      d="M8 19C8 19 10 20.5 16 20.5S24 19 24 19"
      stroke="currentColor"
      strokeWidth="0.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />

    {/* Backrest Detail */}
    <path
      d="M9 12C9 12 12 13 16 13S23 12 23 12"
      stroke="currentColor"
      strokeWidth="0.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    />
  </svg>
);

export default function EmployeeBookingPage() {
  const {
    movies,
    schedules,
    schedulesTimeout,
    selectedDate,
    availableDates,
    handleDateSelection,
    selectedMovie,
    setSelectedMovie,
    selectedSchedule,
    setSelectedSchedule,
    seats,
    seatTypes,
    products,
    selectedSeats,
    setSelectedSeats,
    cart,
    setCart,
    loading,
    step,
    setStep,
    heldSeats,
    socketConnected,
    orphanWarning,
    closeOrphanWarning,
    handleSeatClick,
    handleSeatTypeChange,
    addToCart,
    addProductToCart,
    updateCartQuantity,
    getTotalPrice,
    handlePayment,
    resetBooking,
  } = useEmployeeBooking();

  // Helper functions for date formatting
  const formatDateForPicker = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getDateDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const renderSeat = (seat: EmployeeBookingSeat) => {
    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    const seatStatus = seat.status;
    const isDisabled = seatStatus !== "available";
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
        onClick={() => handleSeatClick(seat)}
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
    <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-red-900/20 text-white p-4">
      <div className="w-full mx-auto space-y-8">
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-red-800/10 rounded-2xl blur-xl"></div>
          <div className="relative bg-gray-900/60 backdrop-blur-sm border border-red-900/50 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-red-100 to-red-200 bg-clip-text text-transparent">
                    Employee Booking
                  </h1>
                  <div className="flex items-center gap-4 mt-2">
                    <p className="text-gray-300 text-lg">
                      Assist offline customers with ticket purchases
                    </p>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={resetBooking}
                className="flex items-center gap-2 bg-gradient-to-r from-red-600/20 to-red-800/20 border-red-500/50 hover:bg-gradient-to-r hover:from-red-600/30 hover:to-red-800/30 transition-all duration-300 backdrop-blur-sm"
              >
                <RefreshCw className="h-4 w-4" />
                New Booking
              </Button>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Steps */}
        <div className="flex items-center justify-center space-x-2 md:space-x-4">
          {EMPLOYEE_BOOKING_STEPS.map((stepName, index) => (
            <div key={stepName} className="flex items-center">
              <div className="relative">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-500 transform ${
                    step === stepName
                      ? "bg-gradient-to-br from-red-600 to-red-800 text-white scale-110 shadow-lg shadow-red-600/30"
                      : index < EMPLOYEE_BOOKING_STEPS.indexOf(step)
                      ? "bg-gradient-to-br from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/30"
                      : "bg-gray-800/80 text-gray-400 backdrop-blur-sm"
                  }`}
                >
                  {index < EMPLOYEE_BOOKING_STEPS.indexOf(step) ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <span className="font-bold">{index + 1}</span>
                  )}
                </div>
                {step === stepName && (
                  <div className="absolute inset-0 bg-red-600 rounded-full animate-ping opacity-20"></div>
                )}
              </div>
              <div className="ml-3 mr-6 hidden md:block">
                <p
                  className={`text-sm font-medium capitalize ${
                    step === stepName
                      ? "text-red-300"
                      : index < EMPLOYEE_BOOKING_STEPS.indexOf(step)
                      ? "text-amber-300"
                      : "text-gray-400"
                  }`}
                >
                  {stepName}
                </p>
              </div>
              {index < EMPLOYEE_BOOKING_STEPS.length - 1 && (
                <div
                  className={`w-8 md:w-16 h-1 mx-2 rounded-full transition-all duration-500 ${
                    index < EMPLOYEE_BOOKING_STEPS.indexOf(step)
                      ? "bg-gradient-to-r from-amber-500 to-amber-400 shadow-sm shadow-amber-500/30"
                      : "bg-gray-800/80"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
          {/* Main Content */}
          <div className="xl:col-span-3 space-y-6">
            {/* Step 1: Enhanced Movie Selection */}
            {step === "movie" && (
              <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
                  <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
                    <Film className="h-5 w-5 text-white" />
                  </div>
                  Select Movie
                </h2>
                <div className="space-y-4">
                  {movies.map((movie, index) => (
                    <Card
                      key={movie.id}
                      className={`group cursor-pointer transition-all duration-500 bg-gradient-to-br from-gray-900/60 to-black/60 border border-gray-700/50 hover:border-red-500/50 hover:shadow-2xl hover:shadow-red-500/10 backdrop-blur-sm rounded-xl transform hover:-translate-y-1 ${
                        selectedMovie?.id === movie.id
                          ? "ring-2 ring-red-500 shadow-2xl shadow-red-500/20 bg-gradient-to-br from-red-900/30 to-gray-900/60"
                          : ""
                      }`}
                      style={{
                        animationDelay: `${index * 100}ms`,
                        animation: "fadeInUp 0.5s ease-out forwards",
                      }}
                    >
                      <div
                        className="p-4"
                        onClick={() => setSelectedMovie(movie)}
                      >
                        <div className="flex items-start gap-4">
                          <div className="relative w-16 h-22 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                            <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent"></div>
                            {/* <Film className="h-8 w-8 text-gray-400 relative z-10" /> */}
                            <img src={movie.thumbnail} alt="Movie Thumbnal" />
                            {selectedMovie?.id === movie.id && (
                              <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm flex items-center justify-center">
                                <CheckCircle className="h-5 w-5 text-red-400" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="font-bold text-lg text-white group-hover:text-red-200 transition-colors">
                                {movie.name}
                              </h3>
                              {selectedMovie?.id === movie.id && (
                                <div className="p-1.5 bg-red-500/20 rounded-full flex-shrink-0">
                                  <CheckCircle className="h-4 w-4 text-red-400" />
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-red-400" />
                                <p className="text-xs text-gray-300">
                                  {movie.duration} min
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Film className="h-3.5 w-3.5 text-amber-400" />
                                <p className="text-xs text-gray-300">
                                  Now Showing
                                </p>
                              </div>
                            </div>
                            {movie.description && (
                              <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                                {movie.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Schedule Selection - Expanded when movie is selected */}
                      {selectedMovie?.id === movie.id && (
                        <div className="border-t border-gray-700/50 p-4 bg-gradient-to-br from-gray-900/40 to-black/40">
                          <div className="flex items-center gap-2 mb-3">
                            <Calendar className="h-4 w-4 text-amber-400" />
                            <h4 className="font-semibold text-amber-300 text-sm">
                              Select Schedule
                            </h4>
                          </div>

                          {/* Date Picker */}
                          {availableDates.length > 0 && (
                            <div className="mb-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                <span className="text-xs text-gray-400 font-medium">
                                  Choose Date
                                </span>
                              </div>
                              <div className="flex gap-2 overflow-x-auto pb-2">
                                {availableDates.map((date) => (
                                  <button
                                    key={date}
                                    onClick={() => handleDateSelection(date)}
                                    className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 border ${
                                      selectedDate === date
                                        ? "bg-gradient-to-br from-amber-500/30 to-amber-600/30 border-amber-500/50 text-amber-200 shadow-lg shadow-amber-500/20"
                                        : "bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-gray-700/50 text-gray-300 hover:border-amber-500/30 hover:text-amber-300"
                                    }`}
                                  >
                                    <div className="text-center">
                                      <div className="font-bold">
                                        {formatDateForPicker(date)}
                                      </div>
                                      <div className="text-xs opacity-75">
                                        {getDateDayName(date)}
                                      </div>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {schedules.length === 0 ? (
                            <div className="text-center py-4">
                              {schedulesTimeout ? (
                                <div>
                                  <div className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-gray-500/20 to-gray-700/20 rounded-full mb-2">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                  </div>
                                  <p className="text-gray-400 text-xs">
                                    No schedules available for this movie
                                  </p>
                                </div>
                              ) : (
                                <div>
                                  <div className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-amber-500/20 to-amber-700/20 rounded-full mb-2">
                                    <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                                  </div>
                                  <p className="text-gray-400 text-xs">
                                    Loading schedules...
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              {schedules.map((schedule) => (
                                <div
                                  key={schedule.id}
                                  className={`p-3 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border rounded-lg hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 ${
                                    selectedSchedule?.id === schedule.id
                                      ? "border-amber-500 shadow-lg shadow-amber-500/20 bg-gradient-to-br from-amber-900/30 to-gray-900/60"
                                      : "border-gray-700/50"
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSchedule(schedule);
                                  }}
                                >
                                  <div className="text-center">
                                    <p className="text-xs text-gray-400 mb-1">
                                      {formatDate(
                                        new Date(schedule.start_movie_time)
                                      )}
                                    </p>
                                    <p className="font-bold text-white text-sm">
                                      {formatTime(
                                        new Date(schedule.start_movie_time)
                                      )}
                                    </p>
                                    {selectedSchedule?.id === schedule.id && (
                                      <CheckCircle className="h-3 w-3 text-amber-400 mx-auto mt-1" />
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
                <div className="mt-6 flex gap-3">
                  <Button
                    onClick={() => {
                      setStep("seats");
                    }}
                    disabled={!selectedMovie || !selectedSchedule}
                    className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
                  >
                    Next: Select Seats
                    <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
                  </Button>
                </div>
              </Card>
            )}

            {/* Step 2: Enhanced Seat Selection */}
            {step === "seats" && selectedSchedule && (
              <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                    <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
                      <Ticket className="h-5 w-5 text-white" />
                    </div>
                    Select Seats
                  </h2>
                  <Button
                    onClick={() => {
                      const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
                      if (currentIndex > 0) {
                        // Always clear selected seats when going back to avoid duplication
                        setSelectedSeats([]);
                        setStep(EMPLOYEE_BOOKING_STEPS[currentIndex - 1]);
                      }
                    }}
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

                {/* Enhanced Selected Seats */}
                {selectedSeats.length > 0 && (
                  <div className="space-y-6 pt-8 border-t border-gray-700/50">
                    <h3 className="font-bold text-xl text-white flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-lg">
                        <Ticket className="h-5 w-5 text-orange-400" />
                      </div>
                      Selected Seats ({selectedSeats.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedSeats.map((seat, index) => (
                        <Card
                          key={seat.id}
                          className="group p-5 bg-gradient-to-br from-orange-500/10 to-orange-700/10 border border-orange-500/30 rounded-xl hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300"
                          style={{
                            animationDelay: `${index * 100}ms`,
                            animation: "fadeInUp 0.5s ease-out forwards",
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-orange-500/20 rounded-lg">
                                <ChairIcon
                                  className="h-5 w-5 text-orange-500"
                                  fill="#F97316"
                                />
                              </div>
                              <div>
                                <p className="font-bold text-white text-lg">
                                  Seat {seat.row}
                                  {seat.column}
                                </p>
                                <p className="text-orange-300 font-medium">
                                  {seat.price.toLocaleString("vi-VN")} VND
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setSelectedSeats(
                                  selectedSeats.filter((s) => s.id !== seat.id)
                                )
                              }
                              className="bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30 hover:border-red-400 transition-all duration-300"
                            >
                              Remove
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Combined Next Button */}
                <div className="mt-6 flex gap-3">
                  {selectedSeats.length > 0 ? (
                    <Button
                      onClick={() => {
                        addToCart();
                      }}
                      className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                    >
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Select Seats & Continue ({selectedSeats.length} seats)
                      <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
                    </Button>
                  ) : (
                    <Button
                      onClick={() => setStep("products")}
                      disabled={
                        cart.filter((item) => item.type === "ticket").length ===
                        0
                      }
                      className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
                    >
                      {cart.filter((item) => item.type === "ticket").length ===
                      0
                        ? "Select seats to continue"
                        : "Next: Food & Beverages"}
                      <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
                    </Button>
                  )}
                </div>
              </Card>
            )}

            {/* Step 3: Enhanced Food & Beverages */}
            {step === "products" && (
              <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <Button
                      onClick={() => {
                        const currentIndex =
                          EMPLOYEE_BOOKING_STEPS.indexOf(step);
                        if (currentIndex > 0) {
                          // When going back to seat selection, restore seats from cart to selectedSeats
                          if (
                            EMPLOYEE_BOOKING_STEPS[currentIndex - 1] === "seats"
                          ) {
                            const ticketsInCart = cart.filter(
                              (item) => item.type === "ticket"
                            );
                            const restoredSeats = ticketsInCart.map(
                              (ticket): EmployeeBookingSelectedSeat => ({
                                id: ticket.id as string,
                                row: ticket.name.split("-")[0].slice(0, -1), // Extract row from "B7 - Standard"
                                column: ticket.name.split("-")[0].slice(-1), // Extract column from "B7 - Standard"
                                audience_type: ticket.audience_type || "adult",
                                price: ticket.price,
                                seat_type_id: 1, // Default seat type, will be updated by actual seat data
                              })
                            );
                            setSelectedSeats(restoredSeats);
                          } else {
                            // For other steps, clear selected seats to avoid duplication
                            setSelectedSeats([]);
                          }
                          setStep(EMPLOYEE_BOOKING_STEPS[currentIndex - 1]);
                        }
                      }}
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                    <h2 className="text-xl font-bold flex items-center gap-3 text-white">
                      <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
                        <ShoppingCart className="h-5 w-5 text-white" />
                      </div>
                      Food & Beverages
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <ShoppingCart className="h-4 w-4" />
                    <span>{products.length} items available</span>
                  </div>
                </div>

                {products.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-full mb-6">
                      <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="text-gray-300 text-xl font-medium">
                      Loading delicious options...
                    </p>
                    <p className="text-gray-500 text-sm mt-2">
                      Please wait while we fetch our menu
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Helper function for calculating combo price */}
                    {(() => {
                      const calculatePrice = (product: any) => {
                        const basePrice = parseFloat(product.price);
                        if (
                          product.type?.toLowerCase() === "combo" &&
                          product.discount &&
                          product.discount > 0
                        ) {
                          return (
                            basePrice - (product.discount / 100) * basePrice
                          );
                        }
                        return basePrice;
                      };

                      return null;
                    })()}

                    {/* Beverages Section */}
                    {products.filter(
                      (p) =>
                        p.category?.toLowerCase() === "beverage" &&
                        p.type?.toLowerCase() !== "combo"
                    ).length > 0 && (
                      <div className="mb-10">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-700/20 rounded-xl">
                            <span className="text-3xl">🥤</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-blue-300">
                              Beverages
                            </h3>
                            <p className="text-blue-400/70 text-sm">
                              {
                                products.filter(
                                  (p) =>
                                    p.category?.toLowerCase() === "beverage" &&
                                    p.type?.toLowerCase() !== "combo"
                                ).length
                              }{" "}
                              items available
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {products
                            .filter(
                              (p) =>
                                p.category?.toLowerCase() === "beverage" &&
                                p.type?.toLowerCase() !== "combo"
                            )
                            .map((product, index) => (
                              <div
                                key={product.id}
                                className="group p-4 bg-gradient-to-r from-blue-500/10 to-blue-700/10 border border-blue-500/20 rounded-xl hover:border-blue-400/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all duration-300"
                                style={{
                                  animationDelay: `${index * 100}ms`,
                                  animation:
                                    "fadeInLeft 0.5s ease-out forwards",
                                }}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-500/20 rounded-xl">
                                      <span className="text-2xl">🥤</span>
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-lg text-white group-hover:text-blue-200 transition-colors">
                                        {product.name}
                                      </h4>
                                      <div className="flex items-center gap-3 mt-1">
                                        {product.type && (
                                          <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                            {product.type}
                                          </span>
                                        )}
                                        {product.discount &&
                                          product.discount > 0 && (
                                            <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-full border border-red-500/30 font-bold">
                                              -{product.discount}% OFF
                                            </span>
                                          )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <p className="font-bold text-xl text-blue-400">
                                        {parseFloat(
                                          product.price
                                        ).toLocaleString("vi-VN")}
                                        <span className="text-sm text-gray-400 ml-1">
                                          VND
                                        </span>
                                      </p>
                                    </div>
                                    <Button
                                      onClick={() => addProductToCart(product)}
                                      className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ShoppingCart className="h-4 w-4" />
                                        Add
                                      </div>
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Food & Snacks Section */}
                    {products.filter(
                      (p) =>
                        p.category?.toLowerCase() !== "beverage" &&
                        p.type?.toLowerCase() !== "combo"
                    ).length > 0 && (
                      <div className="mb-10">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-3 bg-gradient-to-br from-orange-500/20 to-orange-700/20 rounded-xl">
                            <span className="text-3xl">🍪</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-orange-300">
                              Food & Snacks
                            </h3>
                            <p className="text-orange-400/70 text-sm">
                              {
                                products.filter(
                                  (p) =>
                                    p.category?.toLowerCase() !== "beverage" &&
                                    p.type?.toLowerCase() !== "combo"
                                ).length
                              }{" "}
                              items available
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {products
                            .filter(
                              (p) =>
                                p.category?.toLowerCase() !== "beverage" &&
                                p.type?.toLowerCase() !== "combo"
                            )
                            .map((product, index) => (
                              <div
                                key={product.id}
                                className="group p-4 bg-gradient-to-r from-orange-500/10 to-orange-700/10 border border-orange-500/20 rounded-xl hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300"
                                style={{
                                  animationDelay: `${
                                    (index +
                                      products.filter(
                                        (p) =>
                                          p.category?.toLowerCase() ===
                                            "beverage" &&
                                          p.type?.toLowerCase() !== "combo"
                                      ).length) *
                                    100
                                  }ms`,
                                  animation:
                                    "fadeInLeft 0.5s ease-out forwards",
                                }}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-4">
                                    <div className="p-3 bg-orange-500/20 rounded-xl">
                                      <span className="text-2xl">🍪</span>
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-lg text-white group-hover:text-orange-200 transition-colors">
                                        {product.name}
                                      </h4>
                                      <div className="flex items-center gap-3 mt-1">
                                        <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30 font-medium">
                                          {product.category}
                                        </span>
                                        {product.type && (
                                          <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                            {product.type}
                                          </span>
                                        )}
                                        {product.discount &&
                                          product.discount > 0 && (
                                            <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-full border border-red-500/30 font-bold">
                                              -{product.discount}% OFF
                                            </span>
                                          )}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                    <div className="text-right">
                                      <p className="font-bold text-xl text-orange-400">
                                        {parseFloat(
                                          product.price
                                        ).toLocaleString("vi-VN")}
                                        <span className="text-sm text-gray-400 ml-1">
                                          VND
                                        </span>
                                      </p>
                                    </div>
                                    <Button
                                      onClick={() => addProductToCart(product)}
                                      className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                                    >
                                      <div className="flex items-center gap-2">
                                        <ShoppingCart className="h-4 w-4" />
                                        Add
                                      </div>
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Combos Section */}
                    {products.filter((p) => p.type?.toLowerCase() === "combo")
                      .length > 0 && (
                      <div className="mb-10">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="p-3 bg-gradient-to-br from-purple-500/20 to-purple-700/20 rounded-xl">
                            <span className="text-3xl">🎁</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-xl text-purple-300">
                              Combo Deals
                            </h3>
                            <p className="text-purple-400/70 text-sm">
                              {
                                products.filter(
                                  (p) => p.type?.toLowerCase() === "combo"
                                ).length
                              }{" "}
                              special offers available
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {products
                            .filter((p) => p.type?.toLowerCase() === "combo")
                            .map((product, index) => {
                              const basePrice = parseFloat(product.price);
                              const discountAmount = product.discount
                                ? (product.discount / 100) * basePrice
                                : 0;
                              const finalPrice = basePrice - discountAmount;

                              return (
                                <div
                                  key={product.id}
                                  className="group p-4 bg-gradient-to-r from-purple-500/10 to-purple-700/10 border border-purple-500/20 rounded-xl hover:border-purple-400/50 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300"
                                  style={{
                                    animationDelay: `${
                                      (index +
                                        products.filter(
                                          (p) =>
                                            p.category?.toLowerCase() ===
                                              "beverage" &&
                                            p.type?.toLowerCase() !== "combo"
                                        ).length +
                                        products.filter(
                                          (p) =>
                                            p.category?.toLowerCase() !==
                                              "beverage" &&
                                            p.type?.toLowerCase() !== "combo"
                                        ).length) *
                                      100
                                    }ms`,
                                    animation:
                                      "fadeInLeft 0.5s ease-out forwards",
                                  }}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                      <div className="p-3 bg-purple-500/20 rounded-xl">
                                        <span className="text-2xl">🎁</span>
                                      </div>
                                      <div className="flex-1">
                                        <h4 className="font-bold text-lg text-white group-hover:text-purple-200 transition-colors">
                                          {product.name}
                                        </h4>
                                        <div className="flex items-center gap-3 mt-1">
                                          <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30 font-medium">
                                            {product.category}
                                          </span>
                                          <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30 font-medium">
                                            Combo Deal
                                          </span>
                                          {product.discount &&
                                            product.discount > 0 && (
                                              <span className="px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full border border-green-500/30 font-bold">
                                                Save {product.discount}%
                                              </span>
                                            )}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                      <div className="text-right">
                                        {product.discount &&
                                        product.discount > 0 ? (
                                          <div>
                                            <p className="text-sm text-gray-400 line-through">
                                              {basePrice.toLocaleString(
                                                "vi-VN"
                                              )}{" "}
                                              VND
                                            </p>
                                            <p className="font-bold text-xl text-purple-400">
                                              {finalPrice.toLocaleString(
                                                "vi-VN"
                                              )}
                                              <span className="text-sm text-gray-400 ml-1">
                                                VND
                                              </span>
                                            </p>
                                          </div>
                                        ) : (
                                          <p className="font-bold text-xl text-purple-400">
                                            {basePrice.toLocaleString("vi-VN")}
                                            <span className="text-sm text-gray-400 ml-1">
                                              VND
                                            </span>
                                          </p>
                                        )}
                                      </div>
                                      <Button
                                        onClick={() =>
                                          addProductToCart(product)
                                        }
                                        className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold px-6 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                                      >
                                        <div className="flex items-center gap-2">
                                          <ShoppingCart className="h-4 w-4" />
                                          Add
                                        </div>
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    )}

                    {/* Summary Stats */}
                    <div className="mt-8 p-6 bg-gradient-to-r from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
                      <div className="grid grid-cols-3 gap-6">
                        <div className="text-center">
                          <div className="p-3 bg-blue-500/20 rounded-xl inline-block mb-2">
                            <span className="text-2xl">🥤</span>
                          </div>
                          <p className="text-blue-300 font-bold text-lg">
                            {
                              products.filter(
                                (p) =>
                                  p.category?.toLowerCase() === "beverage" &&
                                  p.type?.toLowerCase() !== "combo"
                              ).length
                            }
                          </p>
                          <p className="text-gray-400 text-sm">Beverages</p>
                        </div>
                        <div className="text-center">
                          <div className="p-3 bg-orange-500/20 rounded-xl inline-block mb-2">
                            <span className="text-2xl">🍪</span>
                          </div>
                          <p className="text-orange-300 font-bold text-lg">
                            {
                              products.filter(
                                (p) =>
                                  p.category?.toLowerCase() !== "beverage" &&
                                  p.type?.toLowerCase() !== "combo"
                              ).length
                            }
                          </p>
                          <p className="text-gray-400 text-sm">Food & Snacks</p>
                        </div>
                        <div className="text-center">
                          <div className="p-3 bg-purple-500/20 rounded-xl inline-block mb-2">
                            <span className="text-2xl">🎁</span>
                          </div>
                          <p className="text-purple-300 font-bold text-lg">
                            {
                              products.filter(
                                (p) => p.type?.toLowerCase() === "combo"
                              ).length
                            }
                          </p>
                          <p className="text-gray-400 text-sm">Combo Deals</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="mt-8 flex gap-3">
                  <Button
                    onClick={() => setStep("payment")}
                    className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    <div className="flex items-center justify-center gap-2">
                      Next: Payment & Confirmation
                      <ArrowLeft className="h-5 w-5 rotate-180" />
                    </div>
                  </Button>
                </div>
              </Card>
            )}

            {/* Step 4: Compact Payment & Confirmation */}
            {step === "payment" && (
              <Card className="p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
                {/* Compact Header */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-green-500/20 to-green-700/20 rounded-full mb-3">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1">
                    Confirm Booking
                  </h2>
                  <p className="text-gray-400 text-sm">
                    Review details before completing
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Compact Booking Summary */}
                  <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Film className="h-4 w-4 text-blue-400" />
                          <span className="text-blue-300 font-medium">
                            Movie
                          </span>
                        </div>
                        <p className="text-white font-semibold">
                          {selectedMovie?.name}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {selectedMovie?.duration} min
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-4 w-4 text-green-400" />
                          <span className="text-green-300 font-medium">
                            Schedule
                          </span>
                        </div>
                        <p className="text-white font-semibold">
                          {selectedSchedule &&
                            formatDate(
                              new Date(selectedSchedule.start_movie_time)
                            )}
                        </p>
                        <p className="text-gray-400 text-xs">
                          {selectedSchedule &&
                            formatTime(
                              new Date(selectedSchedule.start_movie_time)
                            )}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="h-4 w-4 text-purple-400" />
                          <span className="text-purple-300 font-medium">
                            Room
                          </span>
                        </div>
                        <p className="text-white font-semibold">
                          {selectedSchedule?.cinemaRoom?.name || "Cinema Hall"}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Ticket className="h-4 w-4 text-amber-400" />
                          <span className="text-amber-300 font-medium">
                            Seats
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {cart
                            .filter((item) => item.type === "ticket")
                            .slice(0, 3)
                            .map((seat, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded border border-amber-500/30"
                              >
                                {seat.name}
                              </span>
                            ))}
                          {cart.filter((item) => item.type === "ticket")
                            .length > 3 && (
                            <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded border border-amber-500/30">
                              +
                              {cart.filter((item) => item.type === "ticket")
                                .length - 3}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compact Payment Method */}
                  <div className="p-4 bg-gradient-to-r from-blue-500/10 to-blue-700/10 border border-blue-500/30 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-blue-400" />
                        <div>
                          <p className="text-blue-300 font-semibold text-sm">
                            Cash Payment
                          </p>
                          <p className="text-blue-200 text-xs">At Counter</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 px-2 py-1 bg-green-500/20 text-green-300 text-xs rounded-full border border-green-500/30">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                        Ready
                      </div>
                    </div>
                  </div>

                  {/* Important Notes - Compact */}
                  <div className="p-3 bg-gradient-to-r from-yellow-500/10 to-yellow-700/10 border border-yellow-500/30 rounded-xl">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-yellow-300 font-semibold text-sm mb-1">
                          Important:
                        </p>
                        <p className="text-yellow-200 text-xs">
                          Arrive 15 min early • Bring valid ID • Food prepared
                          on arrival
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Compact Action Buttons */}
                <div className="flex gap-3 mt-6">
                  <Button
                    onClick={() => {
                      const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
                      if (currentIndex > 0) {
                        // Always clear selected seats when going back to avoid duplication
                        setSelectedSeats([]);
                        setStep(EMPLOYEE_BOOKING_STEPS[currentIndex - 1]);
                      }
                    }}
                    variant="outline"
                    className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white py-2 text-sm"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back
                  </Button>
                  <Button
                    onClick={handlePayment}
                    disabled={loading || cart.length === 0}
                    className="flex-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 text-sm"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Processing...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        Complete ({getTotalPrice().toLocaleString("vi-VN")} VND)
                      </div>
                    )}
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Enhanced Order Summary Sidebar */}
          <div className="space-y-6">
            <Card className="p-6 bg-gradient-to-br from-gray-800/90 to-gray-900/90 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl sticky top-6">
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-red-600/20 to-red-800/20 rounded-lg">
                      <Ticket className="h-5 w-5 text-red-400" />
                    </div>
                    Order Summary
                  </h3>
                  {cart.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-green-500/20 text-green-300 text-sm rounded-full border border-green-500/30 font-medium">
                        {cart.length} items
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-5">
                {/* Movie & Schedule Information - Combined */}
                {selectedMovie && (
                  <div className="relative overflow-hidden">
                    <div className="p-4 bg-gradient-to-r from-blue-500/15 to-blue-700/15 rounded-xl border border-blue-500/25 backdrop-blur-sm">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg">
                          <Film className="h-5 w-5 text-blue-400" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-blue-300 text-sm mb-1">
                            Movie
                          </h4>
                          <p className="font-bold text-white text-base mb-2 leading-tight">
                            {selectedMovie.name}
                          </p>
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="h-4 w-4 text-blue-400" />
                            <span className="text-blue-300 text-sm">
                              {selectedMovie.duration} min
                            </span>
                          </div>

                          {/* Schedule Info within Movie Card */}
                          {selectedSchedule && (
                            <div className="mt-3 pt-3 border-t border-blue-500/20">
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-blue-400" />
                                <span className="text-blue-300 text-sm font-medium">
                                  Show Time
                                </span>
                              </div>
                              <p className="font-bold text-white text-sm mb-1">
                                {formatDate(
                                  new Date(selectedSchedule.start_movie_time)
                                )}
                              </p>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-blue-400" />
                                <span className="text-blue-300 text-sm">
                                  {formatTime(
                                    new Date(selectedSchedule.start_movie_time)
                                  )}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Seat Information - Enhanced */}
                {cart.filter((item) => item.type === "ticket").length > 0 && (
                  <div className="relative overflow-hidden">
                    <div className="p-4 bg-gradient-to-r from-amber-500/15 to-amber-700/15 rounded-xl border border-amber-500/25 backdrop-blur-sm">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-amber-500/20 rounded-lg">
                            <Ticket className="h-5 w-5 text-amber-400" />
                          </div>
                          <h4 className="font-bold text-amber-300 text-sm">
                            Seats
                          </h4>
                        </div>
                        <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30">
                          {cart
                            .filter((item) => item.type === "ticket")
                            .reduce((sum, item) => sum + item.quantity, 0)}{" "}
                          seats
                        </span>
                      </div>
                      <div className="space-y-2">
                        {cart
                          .filter((item) => item.type === "ticket")
                          .map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-3 bg-amber-500/10 rounded-lg border border-amber-500/20"
                            >
                              <div className="flex gap-3 flex-col min-w-8 h-8 px-2 bg-amber-500/20 text-amber-300 text-sm rounded-lg items-center justify-center font-bold mb-1 whitespace-nowrap">
                                {item.name}
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-amber-400 text-sm">
                                  {(item.price * item.quantity).toLocaleString(
                                    "vi-VN"
                                  )}
                                </p>
                                <span className="text-orange-200 text-sm">
                                  VND
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Product Information - Enhanced */}
                {cart.filter((item) => item.type === "product").length > 0 && (
                  <div className="relative overflow-hidden">
                    <div className="p-4 bg-gradient-to-r from-orange-500/15 to-orange-700/15 rounded-xl border border-orange-500/25 backdrop-blur-sm">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-orange-500/20 rounded-lg">
                            <ShoppingCart className="h-5 w-5 text-orange-400" />
                          </div>
                          <h4 className="font-bold text-orange-300 text-sm">
                            Food & Beverages
                          </h4>
                        </div>
                        <span className="px-2 py-1 bg-orange-500/20 text-orange-300 text-xs rounded-full border border-orange-500/30">
                          {cart
                            .filter((item) => item.type === "product")
                            .reduce((sum, item) => sum + item.quantity, 0)}{" "}
                          items
                        </span>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                        {cart
                          .filter((item) => item.type === "product")
                          .map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-2 bg-orange-500/10 rounded-lg border border-orange-500/20"
                            >
                              <div className="flex flex-1 gap-2">
                                <p className="text-white text-sm font-medium leading-tight">
                                  {item.name}
                                </p>
                                <p className="text-orange-300 text-xs">
                                  x{item.quantity}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-orange-400 text-sm">
                                  {(item.price * item.quantity).toLocaleString(
                                    "vi-VN"
                                  )}
                                </p>
                                <span className=" text-orange-200 text-sm">
                                  VND
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Enhanced Total Section */}
                {cart.length > 0 && (
                  <div className="border-t border-gray-700/50 pt-4">
                    <div className="space-y-3">
                      {/* Subtotals */}
                      <div className="space-y-2">
                        {cart.filter((item) => item.type === "ticket").length >
                          0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-300">
                              Tickets (
                              {cart
                                .filter((item) => item.type === "ticket")
                                .reduce((sum, item) => sum + item.quantity, 0)}
                              )
                            </span>
                            <span className="text-amber-400 font-medium">
                              {cart
                                .filter((item) => item.type === "ticket")
                                .reduce(
                                  (sum, item) =>
                                    sum + item.price * item.quantity,
                                  0
                                )
                                .toLocaleString("vi-VN")}{" "}
                              VND
                            </span>
                          </div>
                        )}
                        {cart.filter((item) => item.type === "product").length >
                          0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-300">
                              F&B (
                              {cart
                                .filter((item) => item.type === "product")
                                .reduce((sum, item) => sum + item.quantity, 0)}
                              )
                            </span>
                            <span className="text-orange-400 font-medium">
                              {cart
                                .filter((item) => item.type === "product")
                                .reduce(
                                  (sum, item) =>
                                    sum + item.price * item.quantity,
                                  0
                                )
                                .toLocaleString("vi-VN")}{" "}
                              VND
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Grand Total */}
                      <div className="p-3 bg-gradient-to-r from-red-500/20 to-red-700/20 rounded-xl border border-red-500/30 backdrop-blur-sm">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2 text-red-300 font-bold text-xl">
                            Total
                          </div>
                          <span className="text-lg font-semibold text-red-300">
                            {getTotalPrice().toLocaleString("vi-VN")} VND
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Enhanced Empty State */}
                {cart.length === 0 && !selectedMovie && !selectedSchedule && (
                  <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-2xl mb-4">
                      <Ticket className="h-8 w-8 text-gray-500" />
                    </div>
                    <p className="text-gray-400 text-base font-medium mb-2">
                      No items selected
                    </p>
                    <p className="text-gray-500 text-sm">
                      Start by choosing a movie and schedule
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Orphan Seat Warning Modal */}
      {orphanWarning && (
        <OrphanSeatWarning
          isOpen={orphanWarning.isOpen}
          onClose={closeOrphanWarning}
          onConfirm={orphanWarning.onConfirm}
          seatId={orphanWarning.seatId}
          orphanSeat={orphanWarning.orphanSeat}
          alternatives={orphanWarning.alternatives}
          isNearSoldOut={orphanWarning.isNearSoldOut}
        />
      )}
    </div>
  );
}
