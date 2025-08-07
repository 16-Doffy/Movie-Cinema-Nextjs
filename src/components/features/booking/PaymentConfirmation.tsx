"use client";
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
  User,
  ShoppingCart,
  Coffee,
  Utensils,
  Package,
  Star,
  Clock,
  Receipt,
  Zap,
  Gift,
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { PaymentMethodSelect } from "./PaymentMethodSelect";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
  Promotion,
} from "@/api/types";
import { useState } from "react";

interface PaymentConfirmationProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  loading: boolean;
  totalPrice: number;
  customerId: string;
  selectedPaymentMethod: string;
  selectedPromotion: Promotion | null;
  onBack: () => void;
  onPayment: (customerId: string | null, paymentMethodId: string, selectedPromotion: Promotion | null) => void;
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
  selectedPromotion,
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

  const [internalLoading, setInternalLoading] = useState(false);

  const handlePaymentClick = () => {
    if (internalLoading || loading || !selectedPaymentMethod) return;
    setInternalLoading(true);
    onPayment(customerId || null, selectedPaymentMethod, selectedPromotion);
  };

  return (
    <Card className="p-4 sm:p-6 bg-card border border-border backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      {/* Enhanced Header with Animation */}
      <div className="text-center mb-6 sm:mb-8">
        <div className="relative inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500/20 to-green-700/20 rounded-full mb-3 sm:mb-4 animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-green-700/10 rounded-full animate-ping"></div>
          <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-400 relative z-10" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
          Confirm Booking
        </h2>
        <p className="text-gray-400 text-xs sm:text-sm flex items-center justify-center gap-2">
          <Receipt className="h-3 w-3 sm:h-4 sm:w-4" />
          Check order details before completing
        </p>
      </div>

      <div className="space-y-4 sm:space-y-6">
        {/* Mobile Movie & Schedule Info - New Layout */}
        <div className="lg:hidden p-4 bg-card border border-border rounded-xl shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <Film className="h-5 w-5 text-primary" />
            <h3 className="text-foreground font-semibold text-base">Booking Details</h3>
          </div>

          <div className="flex gap-4">
            {/* Movie Image */}
            <div className="flex-shrink-0">
              <div className="w-20 h-28 bg-muted rounded-lg border border-border flex items-center justify-center">
                {selectedMovie?.thumbnail ? (
                  <img 
                    src={selectedMovie.thumbnail} 
                    alt={selectedMovie.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Film className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
            </div>

            {/* Movie Info */}
            <div className="flex-1 space-y-3">
              <div>
                <h4 className="text-foreground font-bold text-base mb-1">
                  {selectedMovie?.name}
                </h4>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {selectedMovie?.duration} minutes
                  </span>
                  {selectedSchedule?.version && (
                    <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded font-medium">
                      {selectedSchedule.version.name}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-muted-foreground text-xs">Cinema Hall</span>
                  <p className="text-foreground font-medium text-sm">
                    Hall {selectedSchedule?.cinema_room_id || "Cinema Hall"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground text-xs">Selected Seats</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {cart
                      .filter((item) => item.type === "ticket")
                      .map((seat, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-primary/10 text-primary text-xs rounded font-medium"
                        >
                          {seat.name}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground text-xs">Date & Time</span>
                <p className="text-foreground font-medium text-sm">
                  {selectedSchedule && formatDate(new Date(selectedSchedule.start_movie_time))}
                </p>
                <p className="text-muted-foreground text-sm">
                  {selectedSchedule && formatTime(new Date(selectedSchedule.start_movie_time))}
                  {selectedSchedule && (
                    <>
                      <span className="mx-1">-</span>
                      {formatTime(new Date(selectedSchedule.end_movie_time))}
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Movie & Schedule Info - New Design */}
        <div className="hidden lg:block p-6 bg-card border border-border rounded-xl shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <Film className="h-5 w-5 text-primary" />
            <h3 className="text-foreground font-semibold text-lg">Booking Details</h3>
          </div>

          <div className="grid grid-cols-2 gap-8">
            {/* Left Section - Movie Details */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Film className="h-4 w-4 text-blue-400" />
                  <span className="text-blue-300 font-medium text-sm">Movie</span>
                </div>
                <p className="text-foreground font-bold text-xl mb-3">
                  {selectedMovie?.name}
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground text-sm">
                      {selectedMovie?.duration} minutes
                    </span>
                  </div>
                  {selectedSchedule?.version && (
                    <span className="px-3 py-1 bg-blue-500/20 text-blue-300 text-sm rounded-lg border border-blue-500/30 font-medium">
                      {selectedSchedule.version.name}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-purple-400" />
                  <span className="text-purple-300 font-medium text-sm">Cinema Hall</span>
                </div>
                <p className="text-foreground font-semibold text-base">
                  Hall {selectedSchedule?.cinema_room_id || "Cinema Hall"}
                </p>
              </div>
            </div>

            {/* Right Section - Booking Details */}
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-4 w-4 text-green-400" />
                  <span className="text-green-300 font-medium text-sm">Date & Time</span>
                </div>
                <p className="text-foreground font-semibold text-base mb-1">
                  {selectedSchedule && formatDate(new Date(selectedSchedule.start_movie_time))}
                </p>
                <p className="text-muted-foreground text-sm">
                  {selectedSchedule && formatTime(new Date(selectedSchedule.start_movie_time))}
                  {selectedSchedule && (
                    <>
                      <span className="text-muted-foreground mx-2">-</span>
                      {formatTime(new Date(selectedSchedule.end_movie_time))}
                    </>
                  )}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Ticket className="h-4 w-4 text-amber-400" />
                  <span className="text-amber-300 font-medium text-sm">Selected Seats</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cart
                    .filter((item) => item.type === "ticket")
                    .map((seat, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-amber-500/20 text-amber-300 text-sm rounded-lg border border-amber-500/30 font-medium"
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
                {cart.length} items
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
                            ? "Movie Ticket"
                            : "Food & Beverages"}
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

            {/* Promotion Applied */}
            {selectedPromotion && (
              <div className="mt-4 pt-4 border-t border-gray-600/50">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 to-green-600/10 rounded-lg border border-green-500/20">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500/20 rounded-full">
                      <Gift className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-green-300 font-semibold">Promotion Applied</p>
                      <p className="text-green-200 text-xs">
                        {selectedPromotion.title}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-green-300 font-semibold">
                      {selectedPromotion.discount}
                    </p>
                  </div>
                </div>
              </div>
            )}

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
                      {selectedPromotion ? "Promotion applied" : "Includes all items"}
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

        {/* Enhanced Payment Method Selection */}
        <div className="p-5 bg-gradient-to-r from-blue-500/10 to-blue-700/10 border border-blue-500/30 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/20 rounded-full">
              <CreditCard className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <p className="text-blue-300 font-semibold">Payment Method</p>
              <p className="text-blue-200 text-xs">
                Choose your preferred payment method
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
            disabled={internalLoading || loading}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>

          <Button
            onClick={handlePaymentClick}
            disabled={internalLoading || loading || !selectedPaymentMethod}
            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-3 transition-all duration-200 transform hover:scale-[1.02] disabled:scale-100 shadow-lg hover:shadow-xl disabled:shadow-none"
          >
            {(internalLoading || loading) ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Complete Booking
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