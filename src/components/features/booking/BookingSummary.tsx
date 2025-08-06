"use client";
import { Film, Calendar, MapPin, CreditCard, Gift } from "lucide-react";
import { format } from "date-fns";

interface BookingSummaryProps {
  selectedMovie: any;
  selectedSchedule: any;
  cart: any[];
  selectedSeats: any[];
  step: string;
  selectedPromotion?: any;
  getTotalPrice?: () => number;
  getDiscountAmount?: () => number;
}

export const BookingSummary = ({
  selectedMovie,
  selectedSchedule,
  cart,
  selectedSeats,
  step,
  selectedPromotion,
  getTotalPrice,
  getDiscountAmount,
}: BookingSummaryProps) => {
  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  const formatTime = (date: Date) => {
    return format(date, "HH:mm");
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    return getTotalPrice ? getTotalPrice() : calculateSubtotal();
  };

  const calculateDiscount = () => {
    return getDiscountAmount ? getDiscountAmount() : 0;
  };

  return (
    <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden">
      <h3 className="text-base sm:text-lg font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
        <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
        Order Summary
      </h3>

      <div className="space-y-4 sm:space-y-6">
        {/* Movie Info */}
        {selectedMovie && (
          <div className="p-3 sm:p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Film className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
              <span className="text-blue-300 font-medium text-sm sm:text-base">Selected Movie</span>
            </div>
            <h4 className="text-white font-semibold mb-2 text-sm sm:text-base">{selectedMovie.name}</h4>
            <div className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-400">
              <span>{selectedMovie.duration} minutes</span>
              {selectedMovie.nation && <span>{selectedMovie.nation}</span>}
            </div>
          </div>
        )}

        {/* Schedule Info */}
        {selectedSchedule && (
          <div className="p-3 sm:p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
              <span className="text-green-300 font-medium text-sm sm:text-base">Showtime</span>
            </div>
            <div className="text-white">
              <p className="font-semibold text-sm sm:text-base">
                {formatDate(new Date(selectedSchedule.start_movie_time))}
              </p>
              <p className="text-gray-400 text-xs sm:text-sm">
                {formatTime(new Date(selectedSchedule.start_movie_time))}
              </p>
            </div>
          </div>
        )}

        {/* Seats Info */}
        {selectedSeats.length > 0 && (
          <div className="p-3 sm:p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-purple-400" />
              <span className="text-purple-300 font-medium text-sm sm:text-base">Selected Seats</span>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-2 mb-2 overflow-hidden">
              {selectedSeats.map((seat) => (
                <span
                  key={seat.id}
                  className="px-1.5 sm:px-2 py-0.5 sm:py-1 bg-purple-500/20 border border-purple-500/50 rounded text-purple-200 text-xs sm:text-sm flex items-center gap-1 sm:gap-2 break-words"
                >
                  {seat.row}{seat.column}
                  {seat.seat_type && seat.seat_type.seat_type_price && (
                    <span className="ml-1 text-xs text-purple-300 font-medium whitespace-nowrap">
                      {Number(seat.seat_type.seat_type_price).toLocaleString()} VND
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Promotion Info */}
        {selectedPromotion && (
          <div className="p-3 sm:p-4 bg-gradient-to-br from-green-700/40 to-green-800/40 rounded-xl border border-green-600/50">
            <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
              <Gift className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
              <span className="text-green-300 font-medium text-sm sm:text-base">Applied Promotion</span>
            </div>
            <div className="text-white">
              <p className="font-semibold text-sm sm:text-base">{selectedPromotion.title}</p>
              {selectedPromotion.detail && (
                <p className="text-gray-400 text-xs sm:text-sm mt-1">{selectedPromotion.detail}</p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <span className="text-green-300 font-medium text-xs sm:text-sm">Discount:</span>
                <span className="text-green-400 font-bold text-xs sm:text-sm">{selectedPromotion.discount}</span>
              </div>
            </div>
          </div>
        )}

        {/* Cart Items */}
        {cart.length > 0 && (
          <div className="p-3 sm:p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <h4 className="text-white font-semibold mb-2 sm:mb-3 text-sm sm:text-base">Order Details</h4>
            <div className="max-h-24 sm:max-h-32 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-gray-800/50 [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full">
              <div className="space-y-1.5 sm:space-y-2">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between items-start gap-2 p-1.5 sm:p-2 rounded-lg bg-gray-700/30 border border-gray-600/30">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-white text-xs sm:text-sm break-words">{item.name}</p>
                        {/* 🏷️ Show discount badge in cart */}
                        {(item as any).hasDiscount && (
                          <span className="bg-green-600 text-white text-xs px-1 py-0.5 rounded">
                            -{(item as any).discountPercent}%
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span>Qty: {item.quantity}</span>
                        {/* 💰 Show original price if discounted */}
                        {(item as any).hasDiscount && (item as any).originalPrice && (
                          <span className="line-through">
                            {((item as any).originalPrice * item.quantity).toLocaleString()} VND
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-blue-400 font-medium text-xs sm:text-sm flex-shrink-0 whitespace-nowrap">
                      {(item.price * item.quantity).toLocaleString()} VND
                    </p>
                  </div>
                ))}
              </div>
            </div>
            {/* Totals breakdown */}
            <div className="border-t border-gray-600/50 mt-2 sm:mt-3 pt-2 sm:pt-3 space-y-1.5 sm:space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-sm sm:text-base text-white flex-1 min-w-0">Ticket Total</span>
                <span className="text-sm sm:text-base font-bold text-purple-300 flex-shrink-0">
                  {cart.filter(item => item.type === "ticket").reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString()} VND
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-sm sm:text-base text-white flex-1 min-w-0">Food & Beverages Total</span>
                <span className="text-sm sm:text-base font-bold text-yellow-300 flex-shrink-0">
                  {cart.filter(item => item.type === "product").reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString()} VND
                </span>
              </div>
              {selectedPromotion && calculateDiscount() > 0 && (
                <div className="flex justify-between items-center gap-2">
                  <span className="text-sm sm:text-base text-white flex-1 min-w-0">Discount ({selectedPromotion.discount})</span>
                  <span className="text-sm sm:text-base font-bold text-green-400 flex-shrink-0">
                    -{calculateDiscount().toLocaleString()} VND
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center mt-2 gap-2">
                <span className="text-base sm:text-lg font-semibold text-white flex-1 min-w-0">Total</span>
                <span className="text-base sm:text-lg font-bold text-blue-400 flex-shrink-0">
                  {calculateTotal().toLocaleString()} VND
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};