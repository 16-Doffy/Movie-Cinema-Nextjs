"use client";
import { Film, Calendar, MapPin, CreditCard } from "lucide-react";
import { format } from "date-fns";

interface BookingSummaryProps {
  selectedMovie: any;
  selectedSchedule: any;
  cart: any[];
  selectedSeats: any[];
  step: string;
}

export const BookingSummary = ({
  selectedMovie,
  selectedSchedule,
  cart,
  selectedSeats,
  step,
}: BookingSummaryProps) => {
  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  const formatTime = (date: Date) => {
    return format(date, "HH:mm");
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  return (
    <div className="p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl">
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-blue-400" />
        Tóm tắt đơn hàng
      </h3>

      <div className="space-y-6">
        {/* Movie Info */}
        {selectedMovie && (
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-3 mb-3">
              <Film className="h-5 w-5 text-blue-400" />
              <span className="text-blue-300 font-medium">Phim đã chọn</span>
            </div>
            <h4 className="text-white font-semibold mb-2">{selectedMovie.name}</h4>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>{selectedMovie.duration} phút</span>
              {selectedMovie.nation && <span>{selectedMovie.nation}</span>}
            </div>
          </div>
        )}

        {/* Schedule Info */}
        {selectedSchedule && (
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="h-5 w-5 text-green-400" />
              <span className="text-green-300 font-medium">Suất chiếu</span>
            </div>
            <div className="text-white">
              <p className="font-semibold">
                {formatDate(new Date(selectedSchedule.start_movie_time))}
              </p>
              <p className="text-gray-400 text-sm">
                {formatTime(new Date(selectedSchedule.start_movie_time))}
              </p>
            </div>
          </div>
        )}

        {/* Seats Info */}
        {selectedSeats.length > 0 && (
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-3 mb-3">
              <MapPin className="h-5 w-5 text-purple-400" />
              <span className="text-purple-300 font-medium">Ghế đã chọn</span>
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedSeats.map((seat) => (
                <span
                  key={seat.id}
                  className="px-2 py-1 bg-purple-500/20 border border-purple-500/50 rounded text-purple-200 text-sm flex items-center gap-2"
                >
                  {seat.row}{seat.column}
                  {seat.seat_type && seat.seat_type.seat_type_price && (
                    <span className="ml-1 text-xs text-purple-300 font-medium">
                      {Number(seat.seat_type.seat_type_price).toLocaleString()} VNĐ
                    </span>
                  )}
                </span>
              ))}
            </div>
            {/* Total ticket price */}
            <div className="flex justify-between items-center mt-2">
              <span className="text-white font-semibold">Tổng tiền vé</span>
              <span className="text-base font-bold text-purple-300">
                {selectedSeats.reduce((sum, seat) => sum + (seat.seat_type && seat.seat_type.seat_type_price ? Number(seat.seat_type.seat_type_price) : 0), 0).toLocaleString()} VNĐ
              </span>
            </div>
          </div>
        )}

        {/* Cart Items */}
        {cart.length > 0 && (
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <h4 className="text-white font-semibold mb-3">Chi tiết đơn hàng</h4>
            <div className="space-y-2">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="text-white text-sm">{item.name}</p>
                    <p className="text-gray-400 text-xs">
                      Số lượng: {item.quantity}
                    </p>
                  </div>
                  <p className="text-blue-400 font-medium text-sm">
                    {(item.price * item.quantity).toLocaleString()} VNĐ
                  </p>
                </div>
              ))}
            </div>
            {/* Totals breakdown */}
            <div className="border-t border-gray-600/50 mt-3 pt-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-base text-white">Tổng tiền vé</span>
                <span className="text-base font-bold text-purple-300">
                  {cart.filter(item => item.type === "ticket").reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString()} VNĐ
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-base text-white">Tổng tiền đồ ăn/uống</span>
                <span className="text-base font-bold text-yellow-300">
                  {cart.filter(item => item.type === "product").reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString()} VNĐ
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-lg font-semibold text-white">Tổng cộng</span>
                <span className="text-lg font-bold text-blue-400">
                  {cart.reduce((total, item) => total + (item.price * item.quantity), 0).toLocaleString()} VNĐ
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Progress Indicator */}
        <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
          <h4 className="text-white font-semibold mb-3">Tiến độ</h4>
          <div className="space-y-2">
            <div className={`flex items-center gap-2 ${step === "movie" || step === "seats" || step === "products" || step === "payment" ? "text-green-400" : "text-gray-500"}`}>
              <div className={`w-2 h-2 rounded-full ${step === "movie" || step === "seats" || step === "products" || step === "payment" ? "bg-green-400" : "bg-gray-500"}`}></div>
              <span className="text-sm">Chọn phim</span>
            </div>
            <div className={`flex items-center gap-2 ${step === "seats" || step === "products" || step === "payment" ? "text-green-400" : "text-gray-500"}`}>
              <div className={`w-2 h-2 rounded-full ${step === "seats" || step === "products" || step === "payment" ? "bg-green-400" : "bg-gray-500"}`}></div>
              <span className="text-sm">Chọn ghế</span>
            </div>
            <div className={`flex items-center gap-2 ${step === "products" || step === "payment" ? "text-green-400" : "text-gray-500"}`}>
              <div className={`w-2 h-2 rounded-full ${step === "products" || step === "payment" ? "bg-green-400" : "bg-gray-500"}`}></div>
              <span className="text-sm">Sản phẩm</span>
            </div>
            <div className={`flex items-center gap-2 ${step === "payment" ? "text-green-400" : "text-gray-500"}`}>
              <div className={`w-2 h-2 rounded-full ${step === "payment" ? "bg-green-400" : "bg-gray-500"}`}></div>
              <span className="text-sm">Thanh toán</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};