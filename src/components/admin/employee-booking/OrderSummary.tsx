import { Card } from "@/components/ui/card";
import {
  Calendar,
  Clock,
  Film,
  ShoppingCart,
  Ticket,
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
  EmployeeBookingSelectedSeat,
} from "@/types";

interface OrderSummaryItem extends EmployeeBookingCartItem {
  isTemporary?: boolean;
}

interface OrderSummaryProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  selectedSeats: EmployeeBookingSelectedSeat[];
  step: string;
}

export const OrderSummary = ({
  selectedMovie,
  selectedSchedule,
  cart,
  selectedSeats,
  step,
}: OrderSummaryProps) => {
  // Get combined order items for display (cart + currently selected seats)
  const getOrderSummaryItems = () => {
    const cartTickets = cart.filter((item) => item.type === "ticket");
    const cartProducts = cart.filter((item) => item.type === "product");

    // If we're on seat selection step and have selectedSeats, prioritize showing selectedSeats over cart tickets
    if (step === "seats" && selectedSeats.length > 0) {
      // Convert selected seats to display format
      const selectedSeatsAsTickets = selectedSeats.map((seat) => {
        const isInCart = cartTickets.find((ticket) => ticket.id === seat.id);
        return {
          type: "ticket" as const,
          id: seat.id,
          name: `${seat.row}${seat.column} - Standard`,
          quantity: 1,
          price: seat.price,
          audience_type: seat.audience_type,
          isTemporary: !isInCart, // Show as temporary if not in cart yet
        };
      });

      // Add tickets from cart that are NOT in selectedSeats (in case user removed some)
      const cartTicketsNotSelected = cartTickets
        .filter(
          (ticket) => !selectedSeats.find((seat) => seat.id === ticket.id)
        )
        .map((item) => ({ ...item, isTemporary: false }));

      const cartProductsWithFlag = cartProducts.map((item) => ({
        ...item,
        isTemporary: false,
      }));

      return {
        tickets: [...selectedSeatsAsTickets, ...cartTicketsNotSelected],
        products: cartProductsWithFlag,
        all: [
          ...selectedSeatsAsTickets,
          ...cartTicketsNotSelected,
          ...cartProductsWithFlag,
        ],
      };
    } else {
      // For other steps, show cart items normally
      const cartTicketsWithFlag = cartTickets.map((item) => ({
        ...item,
        isTemporary: false,
      }));
      const cartProductsWithFlag = cartProducts.map((item) => ({
        ...item,
        isTemporary: false,
      }));

      return {
        tickets: cartTicketsWithFlag,
        products: cartProductsWithFlag,
        all: [...cartTicketsWithFlag, ...cartProductsWithFlag],
      };
    }
  };

  const orderItems = getOrderSummaryItems();

  return (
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
          {orderItems.all.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-green-500/20 text-green-300 text-sm rounded-full border border-green-500/30 font-medium">
                {orderItems.all.length} items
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
        {orderItems.tickets.length > 0 && (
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
                  {orderItems.tickets.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}{" "}
                  seats
                </span>
              </div>
              <div className="space-y-2">
                {orderItems.tickets.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      item.isTemporary
                        ? "bg-yellow-500/10 border-yellow-500/20" // Temporary selection styling
                        : "bg-amber-500/10 border-amber-500/20" // In cart styling
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`min-w-8 h-8 px-2 text-sm rounded-lg flex items-center justify-center font-bold whitespace-nowrap ${
                          item.isTemporary
                            ? "bg-yellow-500/20 text-yellow-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {item.name}
                      </div>
                      {item.isTemporary && (
                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs rounded-full border border-yellow-500/30">
                          Selected
                        </span>
                      )}
                    </div>

                    <div className="text-right">
                      <p
                        className={`font-bold text-sm ${
                          item.isTemporary
                            ? "text-yellow-400"
                            : "text-amber-400"
                        }`}
                      >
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
        {orderItems.all.length > 0 && (
          <div className="border-t border-gray-700/50 pt-4">
            <div className="space-y-3">
              {/* Subtotals */}
              <div className="space-y-2">
                {orderItems.tickets.length > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">
                      Tickets (
                      {orderItems.tickets.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                      )
                    </span>
                    <span className="text-amber-400 font-medium">
                      {orderItems.tickets
                        .reduce(
                          (sum, item) => sum + item.price * item.quantity,
                          0
                        )
                        .toLocaleString("vi-VN")}{" "}
                      VND
                    </span>
                  </div>
                )}
                {orderItems.products.length > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">
                      F&B (
                      {orderItems.products.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                      )
                    </span>
                    <span className="text-orange-400 font-medium">
                      {orderItems.products
                        .reduce(
                          (sum, item) => sum + item.price * item.quantity,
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
                    {orderItems.all
                      .reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0
                      )
                      .toLocaleString("vi-VN")}{" "}
                    VND
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Empty State */}
        {orderItems.all.length === 0 &&
          !selectedMovie &&
          !selectedSchedule && (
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
  );
}; 