import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  CreditCard,
  Film,
  MapPin,
  Ticket,
  AlertTriangle,
  User,
  Smartphone,
  Banknote,
  ShoppingCart,
  Coffee,
  Utensils,
  Package,
  Star,
  Clock,
  Receipt,
  Zap,
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { PAYMENT_METHODS } from "@/api/modules/orders";
import { PaymentMethodSelect } from "./PaymentMethodSelect";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
} from "@/types";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  getCinemaRoomName: (roomId: number) => string;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string) => void;
  onCustomerIdChange: (customerId: string) => void;
  onPaymentMethodChange: (paymentMethodId: string) => void;
}

export const PaymentConfirmation = ({
  selectedMovie,
  selectedSchedule,
  cart,
  loading,
  totalPrice,
  customerId,
  selectedPaymentMethod,
  getCinemaRoomName,
  onBack,
  onPayment,
  onCustomerIdChange,
  onPaymentMethodChange,
}: PaymentConfirmationProps) => {
  // Helper function to format Vietnamese currency
  const formatVND = (amount: number) => {
    return amount.toLocaleString("vi-VN") + " đ";
  };

  // Helper function to get product icon
  const getProductIcon = (type: string, name: string) => {
    if (type === "ticket") return <Ticket className="h-4 w-4" />;
    if (name.toLowerCase().includes("combo"))
      return <Package className="h-4 w-4" />;
    if (
      name.toLowerCase().includes("drink") ||
      name.toLowerCase().includes("nước")
    )
      return <Coffee className="h-4 w-4" />;
    return <Utensils className="h-4 w-4" />;
  };

  // Helper function to get product color class
  const getProductColorClass = (type: string, name: string) => {
    if (type === "ticket")
      return "from-amber-500/20 to-amber-600/20 border-amber-500/30 text-amber-300";
    if (name.toLowerCase().includes("combo"))
      return "from-purple-500/20 to-purple-600/20 border-purple-500/30 text-purple-300";
    if (
      name.toLowerCase().includes("drink") ||
      name.toLowerCase().includes("nước")
    )
      return "from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-300";
    return "from-green-500/20 to-green-600/20 border-green-500/30 text-green-300";
  };

  // Get version badge color
  const getVersionBadgeColor = (versionName: string) => {
    if (!versionName) return "bg-gray-600/80 text-gray-100 border-gray-500/50";
    const name = versionName.toLowerCase();
    if (name.includes("3d"))
      return "bg-blue-600/80 text-blue-100 border-blue-500/50";
    if (name.includes("4dx"))
      return "bg-purple-600/80 text-purple-100 border-purple-500/50";
    if (name.includes("imax"))
      return "bg-red-600/80 text-red-100 border-red-500/50";
    if (name.includes("2d"))
      return "bg-green-600/80 text-green-100 border-green-500/50";
    return "bg-amber-600/80 text-amber-100 border-amber-500/50";
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      {/* Enhanced Header with Animation */}
      <div className="text-center mb-8">
        <div className="relative inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500/20 to-green-700/20 rounded-full mb-4 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-green-700/10 rounded-full animate-ping"></div>
          <CheckCircle className="h-8 w-8 text-green-400 relative z-10" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          Confirm Booking
        </h2>
        <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
          <Receipt className="h-4 w-4" />
          Review your order details before completing
        </p>
      </div>

      <div className="space-y-6">
        {/* Enhanced Movie & Schedule Info */}
        <div className="p-5 bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl border border-gray-600/50 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <Film className="h-5 w-5 text-cyan-400" />
            <h3 className="text-cyan-300 font-semibold">Booking Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Film className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-300 font-medium text-sm">
                    Movie
                  </span>
                </div>
                <p className="text-white font-bold text-lg">
                  {selectedMovie?.name}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-gray-400" />
                    <span className="text-gray-400 text-xs">
                      {selectedMovie?.duration} min
                    </span>
                  </div>
                  {selectedSchedule?.version && (
                    <div
                      className={`px-2 py-1 rounded text-[10px] font-bold border ${getVersionBadgeColor(
                        selectedSchedule.version.name
                      )}`}
                    >
                      {selectedSchedule.version.name}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-purple-400" />
                  <span className="text-purple-300 font-medium text-sm">
                    Cinema Room
                  </span>
                </div>
                <p className="text-white font-semibold">
                  {selectedSchedule
                    ? getCinemaRoomName(selectedSchedule.cinema_room_id)
                    : "Cinema Hall"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium text-sm">
                    Date & Time
                  </span>
                </div>
                <p className="text-white font-semibold">
                  {selectedSchedule &&
                    formatDate(new Date(selectedSchedule.start_movie_time))}
                </p>
                <p className="text-gray-300 text-sm">
                  {selectedSchedule &&
                    formatTime(new Date(selectedSchedule.start_movie_time))}
                  {selectedSchedule && (
                    <>
                      <span className="text-gray-500 mx-2">-</span>
                      {formatTime(new Date(selectedSchedule.end_movie_time))}
                    </>
                  )}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Ticket className="h-4 w-4 text-amber-400" />
                  <span className="text-amber-300 font-medium text-sm">
                    Selected Seats
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cart
                    .filter((item) => item.type === "ticket")
                    .map((seat, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-lg border border-amber-500/30 font-medium"
                      >
                        {seat.name}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Cart Items Display */}
        {cart.length > 0 && (
          <div className="p-5 bg-gradient-to-r from-gray-700/30 to-gray-800/30 rounded-xl border border-gray-600/50">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingCart className="h-5 w-5 text-cyan-400" />
              <h3 className="text-cyan-300 font-semibold">Order Summary</h3>
              <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded-full">
                {cart.length} item{cart.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
              {cart.map((item, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border bg-gradient-to-r ${getProductColorClass(
                    item.type,
                    item.name
                  )} transition-all duration-200 hover:scale-[1.02]`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 rounded-full bg-black/20">
                        {getProductIcon(item.type, item.name)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{item.name}</p>
                        <p className="text-xs opacity-75">
                          {item.type === "ticket"
                            ? "Cinema Ticket"
                            : "Food & Beverage"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatVND(item.price)}</p>
                      <p className="text-xs opacity-75">Qty: {item.quantity}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Price with Enhanced Design */}
            <div className="mt-4 pt-4 border-t border-gray-600/50">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/20 to-green-600/20 rounded-lg border border-green-500/30">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-full">
                    <Receipt className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-green-300 font-semibold">Total Amount</p>
                    <p className="text-green-200 text-xs">
                      Including all items
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-300">
                    {formatVND(totalPrice)}
                  </p>
                  <p className="text-green-200 text-xs">
                    {cart.reduce((total, item) => total + item.quantity, 0)}{" "}
                    items
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Customer ID Section */}
        <div className="p-5 bg-gradient-to-r from-purple-500/10 to-purple-700/10 border border-purple-500/30 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/20 rounded-full">
              <User className="h-5 w-5 text-purple-400" />
            </div>
            <div>
              <p className="text-purple-300 font-semibold">
                Customer Membership
              </p>
              <p className="text-purple-200 text-xs">
                Earn points and enjoy exclusive benefits
              </p>
            </div>
            <Star className="h-4 w-4 text-purple-400 animate-pulse" />
          </div>
          <Input
            type="text"
            placeholder="Enter customer ID to earn member points..."
            value={customerId}
            onChange={(e) => onCustomerIdChange(e.target.value)}
            className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 transition-all duration-200"
          />
          {customerId && (
            <div className="mt-2 flex items-center gap-2 text-xs text-purple-300">
              <Star className="h-3 w-3" />
              Member will earn points for this purchase
            </div>
          )}
        </div>

        {/* Enhanced Payment Method Selection */}
        <div className="p-5 bg-gradient-to-r from-blue-500/10 to-blue-700/10 border border-blue-500/30 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/20 rounded-full">
              <CreditCard className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-blue-300 font-semibold">Payment Method</p>
              <p className="text-blue-200 text-xs">
                Choose your preferred payment option
              </p>
            </div>
            <Zap className="h-4 w-4 text-blue-400 animate-pulse" />
          </div>

          {/* Payment Method Select Dropdown */}
          <PaymentMethodSelect
            selectedPaymentMethod={selectedPaymentMethod}
            onPaymentMethodChange={onPaymentMethodChange}
          />
        </div>

        {/* Enhanced Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button
            onClick={onBack}
            variant="outline"
            className="flex-1 bg-gray-800/50 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 hover:text-white transition-all duration-200 py-3"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>

          <Button
            onClick={() => onPayment(customerId || null, selectedPaymentMethod)}
            disabled={loading || !selectedPaymentMethod}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 shadow-lg hover:shadow-xl disabled:shadow-none"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Complete Booking ({formatVND(totalPrice)})
              </>
            )}
          </Button>
        </div>

        {/* Security Notice */}
        <div className="mt-4 p-3 bg-gray-700/30 rounded-lg border border-gray-600/30">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CheckCircle className="h-3 w-3 text-green-400" />
            Your booking information is secure and encrypted
          </div>
        </div>
      </div>
    </Card>
  );
};
