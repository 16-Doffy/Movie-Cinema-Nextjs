import { ArrowLeft, CreditCard, Film, Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

interface PaymentConfirmationProps {
  selectedMovie: any;
  selectedSchedule: any;
  cart: any[];
  selectedSeats?: any[];
  loading: boolean;
  totalPrice: number;
  onBack: () => void;
  onPayment: (methodId: string) => void;
}

export const PaymentConfirmation = ({
  selectedMovie,
  selectedSchedule,
  cart,
  selectedSeats = [],
  loading,
  totalPrice,
  onBack,
  onPayment,
}: PaymentConfirmationProps) => {
  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  const formatTime = (date: Date) => {
    return format(date, "HH:mm");
  };

  // Calculate totals
  const totalTicket =
    cart.filter(item => item.type === "ticket").reduce((sum, item) => sum + item.price * item.quantity, 0)
    || (selectedSeats ? selectedSeats.reduce((sum, seat) => sum + (seat.seat_type && seat.seat_type.seat_type_price ? Number(seat.seat_type.seat_type_price) : 0), 0) : 0);
  const totalFood = cart.filter(item => item.type === "product").reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalAll = totalTicket + totalFood;

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash");
  const paymentMethods = [
    "Cash",
    "MoMo",
    "Paypal",
    "Visa",
    "VNPay",
    "ZaloPay",
  ];
  const paymentMethodMap: Record<string, string> = {
    Cash: "1",
    MoMo: "2",
    Paypal: "3",
    Visa: "4",
    VNPay: "5",
    ZaloPay: "6",
  };

  return (
    <div className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <CreditCard className="h-5 w-5 text-white" />
        </div>
        Thanh toán & Xác nhận
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Payment Form */}
        <div className="space-y-6">
          <div className="p-6 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <h3 className="text-lg font-semibold text-white mb-4">Thông tin thanh toán</h3>
            
            {/* Payment Method Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">Phương thức thanh toán</label>
              <div className="flex flex-wrap gap-3">
                {paymentMethods.map((method) => (
                  <label key={method} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer border transition-all duration-200 ${paymentMethod === method ? "border-blue-500 bg-blue-900/30 text-blue-200" : "border-gray-600 bg-gray-800/40 text-gray-300 hover:border-blue-400"}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="form-radio text-blue-500 focus:ring-blue-500"
                    />
                    <span>{method}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Số thẻ
                </label>
                <input
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  className="w-full px-4 py-3 bg-gray-800/60 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Ngày hết hạn
                  </label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 bg-gray-800/60 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CVV
                  </label>
                  <input
                    type="text"
                    placeholder="123"
                    className="w-full px-4 py-3 bg-gray-800/60 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tên chủ thẻ
                </label>
                <input
                  type="text"
                  placeholder="NGUYEN VAN A"
                  className="w-full px-4 py-3 bg-gray-800/60 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Film className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-300 font-medium">Phim</span>
                </div>
                <p className="text-white font-semibold">{selectedMovie?.name}</p>
                <p className="text-gray-400 text-xs">
                  {selectedMovie?.duration} phút
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium">Suất chiếu</span>
                </div>
                <p className="text-white font-semibold">
                  {selectedSchedule &&
                    formatDate(new Date(selectedSchedule.start_movie_time))}
                </p>
                <p className="text-gray-400 text-xs">
                  {selectedSchedule &&
                    formatTime(new Date(selectedSchedule.start_movie_time))}
                </p>
              </div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="p-4 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50">
            <h3 className="text-lg font-semibold text-white mb-4">Chi tiết đơn hàng</h3>
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="text-white font-medium">{item.name}</p>
                    <p className="text-gray-400 text-sm">
                      Số lượng: {item.quantity}
                    </p>
                  </div>
                  <p className="text-blue-400 font-semibold">
                    {(item.price * item.quantity).toLocaleString()} VNĐ
                  </p>
                </div>
              ))}
            </div>
            {/* Totals breakdown */}
            <div className="border-t border-gray-600/50 mt-4 pt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-base text-white">Tổng tiền vé</span>
                <span className="text-base font-bold text-purple-300">{totalTicket.toLocaleString()} VNĐ</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-base text-white">Tổng tiền đồ ăn/uống</span>
                <span className="text-base font-bold text-yellow-300">{totalFood.toLocaleString()} VNĐ</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-lg font-semibold text-white">Tổng cộng</span>
                <span className="text-xl font-bold text-blue-400">{totalAll.toLocaleString()} VNĐ</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="mt-6 flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 bg-gradient-to-r from-gray-600/20 to-gray-700/20 border border-gray-500/50 hover:bg-gradient-to-r hover:from-gray-600/30 hover:to-gray-700/30 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          Quay lại
        </button>
        <button
          onClick={() => onPayment(paymentMethodMap[paymentMethod])}
          disabled={loading || !paymentMethod}
          className="flex-1 bg-gradient-to-r from-green-600 to-green-800 hover:from-green-700 hover:to-green-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {loading ? "Đang xử lý..." : "Hoàn tất thanh toán"}
          <CreditCard className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}; 