import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  Film,
  ShoppingCart,
  Ticket,
  ArrowLeft,
  CheckCircle,
  Plus,
  Minus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { formatDate, formatTime, formatVND } from "@/lib/utils";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingCartItem,
  EmployeeBookingSelectedSeat,
  Promotion,
} from "@/api/types";
import { roundUpToNearest } from "@/utils/roundUtils";

// interface OrderSummaryItem extends EmployeeBookingCartItem {
//   isTemporary?: boolean;
// }

interface OrderSummaryProps {
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  cart: EmployeeBookingCartItem[];
  selectedSeats: EmployeeBookingSelectedSeat[];
  step: string;
  // Navigation functions
  onMovieNext?: () => void;
  onSeatBack?: () => void;
  onSeatNext?: () => void;
  onAddToCart?: () => void;
  onProductBack?: () => void;
  onProductNext?: () => void;
  onPaymentBack?: () => void;
  // Additional props for payment step
  loading?: boolean;
  customerId?: string;
  selectedPaymentMethod?: string;
  selectedPromotion?: Promotion | null;
  onPayment?: (
    customerId: string | null,
    paymentMethodId: string,
    selectedPromotion?: Promotion | null
  ) => void;
  onCustomerIdChange?: (customerId: string) => void;
  onPaymentMethodChange?: (paymentMethodId: string) => void;
  onPromotionSelect?: (promotion: Promotion | null) => void;
  // Quantity management functions
  updateCartQuantity?: (itemId: string | number, newQuantity: number) => void;
  // Repayment mode flag
  isRepaymentMode?: boolean;
  // Original ticket total for repayment mode
  originalTicketTotal?: string;
}

export const OrderSummary = ({
  selectedMovie,
  selectedSchedule,
  cart,
  selectedSeats,
  step,
  onMovieNext,
  onSeatBack,
  onSeatNext,
  onAddToCart,
  onProductBack,
  onProductNext,
  onPaymentBack,
  loading,
  customerId,
  selectedPaymentMethod,
  selectedPromotion,
  onPayment,

  updateCartQuantity,
  isRepaymentMode = false,
  originalTicketTotal,
}: OrderSummaryProps) => {
  // Helper function to group couple seats together
  const groupCoupleSeats = (tickets: any[]) => {
    const groupedTickets: any[] = [];
    const processedIds = new Set<string>();

    tickets.forEach((ticket) => {
      if (processedIds.has(ticket.id)) return;

      const seatName = ticket.name.trim();
      const row = seatName.slice(0, -1); // Extract row (e.g., "A" from "A1")
      const col = parseInt(seatName.slice(-1)); // Extract column (e.g., 1 from "A1")

      // Check if this is a couple seat or adjacent to one
      const isCoupleSeat =
        ticket.name.toLowerCase().includes("couple") ||
        ticket.name.toLowerCase().includes("đôi");

      if (isCoupleSeat) {
        // Find the adjacent seat
        const adjacentSeat = tickets.find((t) => {
          const tSeatName = t.name.trim();
          const tRow = tSeatName.slice(0, -1);
          const tCol = parseInt(tSeatName.slice(-1));
          return tRow === row && tCol === col + 1 && !processedIds.has(t.id);
        });

        if (adjacentSeat) {
          // Group them together
          groupedTickets.push({
            type: "ticket" as const,
            id: `${ticket.id}-${adjacentSeat.id}`,
            name: `${row}${col}-${row}${col + 1}`,
            quantity: 2,
            price: ticket.price + adjacentSeat.price,
            audience_type: ticket.audience_type,
            isTemporary: ticket.isTemporary || adjacentSeat.isTemporary,
            isCoupleSeat: true,
            originalSeats: [ticket, adjacentSeat],
          });
          processedIds.add(ticket.id);
          processedIds.add(adjacentSeat.id);
        } else {
          // Single couple seat (shouldn't happen but handle gracefully)
          groupedTickets.push({ ...ticket, isCoupleSeat: false });
          processedIds.add(ticket.id);
        }
      } else {
        // Check if this seat is adjacent to a couple seat
        const isAdjacentToCouple = tickets.find((t) => {
          const tSeatName = t.name.trim();
          const tRow = tSeatName.slice(0, -1);
          const tCol = parseInt(tSeatName.slice(-1));
          const isCouple =
            t.name.toLowerCase().includes("couple") ||
            t.name.toLowerCase().includes("đôi");
          return (
            tRow === row &&
            (tCol === col - 1 || tCol === col + 1) &&
            isCouple &&
            !processedIds.has(t.id)
          );
        });

        if (!isAdjacentToCouple) {
          groupedTickets.push({ ...ticket, isCoupleSeat: false });
          processedIds.add(ticket.id);
        }
      }
    });

    return groupedTickets;
  };

  // Get combined order items for display (cart + currently selected seats)
  const getOrderSummaryItems = () => {
    const cartTickets = cart.filter((item) => item.type === "ticket");
    const cartProducts = cart.filter((item) => item.type === "product");

    if (step === "seats" && selectedSeats.length > 0) {
      // Convert selected seats to display format
      const selectedSeatsAsTickets = selectedSeats.map((seat) => {
        const isInCart = cartTickets.find((ticket) => ticket.id === seat.id);
        return {
          type: "ticket" as const,
          id: seat.id,
          name: `${seat.row}${seat.column}`,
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

      const allTickets = [...selectedSeatsAsTickets, ...cartTicketsNotSelected];
      const groupedTickets = groupCoupleSeats(allTickets);

      return {
        tickets: groupedTickets,
        products: cartProductsWithFlag,
        all: [...groupedTickets, ...cartProductsWithFlag],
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

      const groupedTickets = groupCoupleSeats(cartTicketsWithFlag);

      return {
        tickets: groupedTickets,
        products: cartProductsWithFlag,
        all: [...groupedTickets, ...cartProductsWithFlag],
      };
    }
  };

  const orderItems = getOrderSummaryItems();

  // Calculate totals and promotion
  let totalTickets: number;
  let totalProducts: number;
  let totalBeforePromotion: number;

  if (isRepaymentMode && originalTicketTotal) {
    // In repayment mode, use the original ticket total from the order
    totalTickets = parseFloat(originalTicketTotal);
    totalProducts = orderItems.products.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    totalBeforePromotion = totalTickets + totalProducts;

    // Debug logging for repayment mode
    console.log("=== REPAYMENT MODE DEBUG ===");
    console.log("isRepaymentMode:", isRepaymentMode);
    console.log("originalTicketTotal:", originalTicketTotal);
    console.log("totalTickets (from original):", totalTickets);
    console.log("totalProducts:", totalProducts);
    console.log("totalBeforePromotion:", totalBeforePromotion);
    console.log("==========================");
  } else {
    // Normal booking mode - calculate from cart and selectedSeats
    totalTickets = orderItems.tickets.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    totalProducts = orderItems.products.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    totalBeforePromotion = totalTickets + totalProducts;
  }

  // Promotion calculation
  let promotionAmount = 0;
  let finalTotal = totalBeforePromotion;
  if (selectedPromotion && selectedPromotion.discount) {
    const promotionDiscount = parseFloat(
      String(selectedPromotion.discount ?? "0")
    );
    const isPercentage = selectedPromotion.promotionType?.type === "percentage";
    promotionAmount = isPercentage
      ? Math.round(totalBeforePromotion * (promotionDiscount / 100))
      : Math.round(promotionDiscount);
    finalTotal = roundUpToNearest(totalBeforePromotion - promotionAmount, 1000);
  }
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
                  <h4 className="font-bold text-amber-300 text-sm">Seats</h4>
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
                {(() => {
                  console.log("=== TICKET DISPLAY DEBUG ===");
                  console.log("isRepaymentMode:", isRepaymentMode);
                  console.log("originalTicketTotal:", originalTicketTotal);
                  console.log("orderItems.tickets:", orderItems.tickets);
                  console.log("==========================");
                  return null;
                })()}
                {isRepaymentMode && originalTicketTotal ? (
                  // In repayment mode, show a single line item for all tickets
                  <div className="flex items-center justify-between p-3 rounded-lg border bg-amber-500/10 border-amber-500/20">
                    <div className="flex items-center gap-2">
                      <div className="min-w-8 h-8 px-2 text-sm rounded-lg flex items-center justify-center font-bold whitespace-nowrap bg-amber-500/20 text-amber-300">
                        {orderItems.tickets.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        )}{" "}
                        Seats
                      </div>
                      <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-full border border-amber-500/30">
                        Original Price
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-amber-400">
                        {parseFloat(originalTicketTotal).toLocaleString(
                          "vi-VN"
                        )}
                      </p>
                      <span className="text-orange-200 text-sm">VND</span>
                    </div>
                  </div>
                ) : (
                  // Normal mode - show individual tickets
                  orderItems.tickets.map((item, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        item.isTemporary
                          ? "bg-yellow-500/10 border-yellow-500/20" // Temporary selection styling
                          : item.isCoupleSeat
                          ? "bg-purple-500/10 border-purple-500/20" // Couple seat styling
                          : "bg-amber-500/10 border-amber-500/20" // In cart styling
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={`min-w-8 h-8 px-2 text-sm rounded-lg flex items-center justify-center font-bold whitespace-nowrap ${
                            item.isTemporary
                              ? "bg-yellow-500/20 text-yellow-300"
                              : item.isCoupleSeat
                              ? "bg-purple-500/20 text-purple-300"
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
                        {item.isCoupleSeat && (
                          <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30">
                            Couple Seat
                          </span>
                        )}
                      </div>

                      <div className="text-right">
                        <p
                          className={`font-bold text-sm ${
                            item.isTemporary
                              ? "text-yellow-400"
                              : item.isCoupleSeat
                              ? "text-purple-400"
                              : "text-amber-400"
                          }`}
                        >
                          {(item.price * item.quantity).toLocaleString("vi-VN")}
                        </p>
                        <span className="text-orange-200 text-sm">VND</span>
                      </div>
                    </div>
                  ))
                )}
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
                      className="p-3 bg-orange-500/10 rounded-lg border border-orange-500/20 space-y-2"
                    >
                      {/* Product name and price */}
                      <div className="flex items-center justify-between">
                        <p className="text-white text-sm font-medium leading-tight flex-1">
                          {item.name}
                        </p>
                        <div className="text-right">
                          <p className="font-bold text-orange-400 text-sm">
                            {(item.price * item.quantity).toLocaleString(
                              "vi-VN"
                            )}{" "}
                            <span className="text-orange-200 text-xs">VND</span>
                          </p>
                          <p className="text-orange-300 text-xs">
                            {item.price.toLocaleString("vi-VN")} VND each
                          </p>
                        </div>
                      </div>

                      {/* Enhanced Quantity controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Button
                            onClick={() =>
                              updateCartQuantity &&
                              updateCartQuantity(
                                item.id,
                                Math.max(0, item.quantity - 1)
                              )
                            }
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 border-orange-500/50 text-orange-400 hover:bg-orange-500/20 hover:text-orange-300 transition-colors"
                            disabled={item.quantity <= 1}
                          >
                            {item.quantity <= 1 ? (
                              <Trash2 className="h-4 w-4" />
                            ) : (
                              <Minus className="h-4 w-4" />
                            )}
                          </Button>

                          <div className="px-4 py-2 bg-orange-500/20 text-orange-300 text-base rounded-lg border border-orange-500/30 min-w-[3rem] text-center font-bold">
                            {item.quantity}
                          </div>

                          <Button
                            onClick={() =>
                              updateCartQuantity &&
                              updateCartQuantity(item.id, item.quantity + 1)
                            }
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 border-orange-500/50 text-orange-400 hover:bg-orange-500/20 hover:text-orange-300 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        <Button
                          onClick={() =>
                            updateCartQuantity && updateCartQuantity(item.id, 0)
                          }
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 border-red-500/50 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          <span className="text-sm font-medium">Remove</span>
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Total Section */}
        {orderItems.all.length > 0 && (
          <div className="relative animate-slide-up animation-delay-600">
            <div className="glass-effect p-5 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-xl border border-gray-600/50 backdrop-blur-sm">
              {/* Subtotals */}
              <div className="space-y-3 mb-4">
                {orderItems.tickets.length > 0 && (
                  <div className="flex justify-between items-center p-3 glass-effect rounded-lg border border-amber-500/20 bg-gradient-to-r from-amber-500/5 to-orange-500/5">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-amber-400" />
                      <span className="text-amber-300 font-medium">
                        Tickets (
                        {orderItems.tickets.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        )}
                        )
                      </span>
                    </div>
                    <span className="text-amber-400 font-bold">
                      {formatVND(
                        isRepaymentMode && originalTicketTotal
                          ? parseFloat(originalTicketTotal)
                          : orderItems.tickets.reduce(
                              (sum, item) => sum + item.price * item.quantity,
                              0
                            )
                      )}
                    </span>
                  </div>
                )}

                {orderItems.products.length > 0 && (
                  <div className="flex justify-between items-center p-3 glass-effect rounded-lg border border-orange-500/20 bg-gradient-to-r from-orange-500/5 to-red-500/5">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-orange-400" />
                      <span className="text-orange-300 font-medium">
                        F&B (
                        {orderItems.products.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        )}
                        )
                      </span>
                    </div>
                    <span className="text-orange-400 font-bold">
                      {formatVND(
                        orderItems.products.reduce(
                          (sum, item) => sum + item.price * item.quantity,
                          0
                        )
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* Enhanced Grand Total */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-red-600/15 to-red-700/10 animate-pulse"></div>
                <div className="relative p-4 glass-effect bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-xl border border-red-500/40 shadow-2xl shadow-red-500/20">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="text-red-300 font-bold text-sm">
                            Before Discount
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-red-300">
                          {formatVND(
                            isNaN(Number(totalBeforePromotion))
                              ? 0
                              : Number(totalBeforePromotion)
                          )}
                        </span>
                      </div>
                    </div>
                    {selectedPromotion && promotionAmount > 0 && (
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="text-green-300 font-bold text-sm">
                              Discount
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-green-300">
                            -
                            {formatVND(
                              isNaN(Number(promotionAmount))
                                ? 0
                                : Number(promotionAmount)
                            )}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Empty State */}
        {orderItems.all.length === 0 && !selectedMovie && !selectedSchedule && (
          <div className="text-center py-12 animate-fade-in">
            <div className="relative mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-3xl shadow-2xl">
                <Ticket className="h-10 w-10 text-gray-500" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-amber-500/10 rounded-3xl blur-xl"></div>
            </div>
            <h4 className="text-gray-300 text-xl font-bold mb-3">
              Your Order is Empty
            </h4>
            <p className="text-gray-400 text-base font-medium mb-2">
              Ready to start your cinema experience?
            </p>
            <p className="text-gray-500 text-sm max-w-sm mx-auto">
              Begin by selecting a movie and showtime to continue with your
              booking
            </p>
            <div className="flex items-center justify-center gap-2 mt-4">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <span className="text-amber-400 text-sm font-medium">
                Let's get started!
              </span>
            </div>
          </div>
        )}

        {/* Navigation Buttons - Step specific */}
        {step && (
          <div className="mt-6 pt-6 border-t border-gray-700/50">
            {/* Movie Selection Step */}
            {step === "movie" && (
              <Button
                onClick={onMovieNext}
                disabled={!selectedMovie || !selectedSchedule}
                className="w-full bg-gradient-to-r from-primary/50 via-primary/40 to-primary/30  hover:from-primary/15 hover:to-primary-10 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
              >
                Next
                <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
              </Button>
            )}

            {/* Seat Selection Step */}
            {step === "seats" && (
              <div className="space-y-3">
                <Button
                  onClick={onSeatBack}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white py-3"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Movies
                </Button>
                {selectedSeats.length > 0 ? (
                  <Button
                    onClick={onAddToCart}
                    className="w-full bg-gradient-to-r from-primary/50 via-primary/40 to-primary/30  hover:from-primary/15 hover:to-primary-10 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart & Continue
                  </Button>
                ) : (
                  <Button
                    onClick={onSeatNext}
                    disabled={
                      cart.filter((item) => item.type === "ticket").length === 0
                    }
                    className="w-full bg-gradient-to-r from-primary/50 via-primary/40 to-primary/30  hover:from-primary/15 hover:to-primary-10 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
                  >
                    {cart.filter((item) => item.type === "ticket").length === 0
                      ? "Select seats to continue"
                      : "Next: Food & Beverages"}
                    <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
                  </Button>
                )}
              </div>
            )}

            {/* Product Selection Step */}
            {step === "products" && (
              <div className="space-y-3">
                <Button
                  onClick={onProductBack}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white py-3"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Seats
                </Button>
                <Button
                  onClick={onProductNext}
                  className="w-full bg-gradient-to-r from-primary/50 via-primary/40 to-primary/30  hover:from-primary/15 hover:to-primary-10 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                >
                  <div className="flex items-center justify-center gap-2">
                    Next: Payment
                    <ArrowLeft className="h-5 w-5 rotate-180" />
                  </div>
                </Button>
              </div>
            )}

            {/* Payment Step */}
            {step === "payment" && !isRepaymentMode && (
              <div className="space-y-3">
                <Button
                  onClick={onPaymentBack}
                  variant="outline"
                  className="w-full border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white py-3"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Products
                </Button>
                <Button
                  onClick={() =>
                    onPayment &&
                    onPayment(
                      customerId || null,
                      selectedPaymentMethod || "1",
                      selectedPromotion
                    )
                  }
                  disabled={loading || cart.length === 0}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle className="h-5 w-5" />
                      Complete Payment (
                      {formatVND(
                        isNaN(Number(finalTotal)) ? 0 : Number(finalTotal)
                      )}
                      )
                    </div>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};
