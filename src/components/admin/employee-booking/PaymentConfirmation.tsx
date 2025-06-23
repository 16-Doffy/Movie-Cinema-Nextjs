import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  CreditCard,
  Film,
  MapPin,
  Ticket,
  AlertTriangle,
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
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
  onBack: () => void;
  onPayment: () => void;
}

export const PaymentConfirmation = ({
  selectedMovie,
  selectedSchedule,
  cart,
  loading,
  totalPrice,
  onBack,
  onPayment,
}: PaymentConfirmationProps) => {
  return (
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
          onClick={onBack}
          variant="outline"
          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white py-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <Button
          onClick={onPayment}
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
              Complete ({totalPrice.toLocaleString("vi-VN")} VND)
            </div>
          )}
        </Button>
      </div>
    </Card>
  );
}; 