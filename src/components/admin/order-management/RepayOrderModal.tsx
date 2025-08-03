"use client";

import React, { useState, useEffect } from "react";
import { X, CreditCard, AlertCircle, CheckCircle } from "lucide-react";
import { EnhancedOrder, CreateOrderDto, ordersApi } from "@/api/modules/orders";
import { useEmployeeBooking } from "@/hooks/features/use-employee-booking";
import {
  PaymentMethodSelect,
  OrderSummary,
  EmployeeBookingConfirmationModal,
  MemberBenefits,
} from "@/components/admin/employee-booking";
import { Promotion } from "@/api/types";

interface RepayOrderModalProps {
  isOpen: boolean;
  order: EnhancedOrder | null;
  onClose: () => void;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export const RepayOrderModal: React.FC<RepayOrderModalProps> = ({
  isOpen,
  order,
  onClose,
  onSuccess,
  onError,
}) => {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("1");
  const [isUpdating, setIsUpdating] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [cashPaymentConfirmed, setCashPaymentConfirmed] = useState(false);
  const [showCashConfirmation, setShowCashConfirmation] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null
  );

  // Get employee booking hook - only for cart and total price calculation
  const { cart, setCart, getTotalPrice } = useEmployeeBooking();

  // Pre-populate data when order changes
  useEffect(() => {
    console.log("Pre-populate effect:", {
      hasOrder: !!order,
      isOpen,
      cartCount: cart.length,
    });

    if (order && isOpen) {
      setCustomerId(order.user?.id || "");
      setErrorMessage("");

      // Auto-confirm cash payment for repayment mode
      if (selectedPaymentMethod === "1") {
        setCashPaymentConfirmed(true);
      }

      // Pre-populate cart with existing products and tickets
      const cartItems: any[] = [];

      // Add existing products to cart
      if (order.orderExtras && order.orderExtras.length > 0) {
        console.log("Pre-populating products for order:", order.id);
        const productItems = order.orderExtras.map((extra) => ({
          type: "product" as const,
          id: extra.product.id,
          name: extra.product.name,
          quantity: extra.quantity,
          price: parseFloat(extra.product.price),
        }));
        cartItems.push(...productItems);
      }

      // Add existing tickets to cart for display purposes only
      if (order.orderDetails && order.orderDetails.length > 0) {
        console.log("Pre-populating tickets for order:", order.id);
        const existingSeats = order.orderDetails.map((detail) => ({
          id: detail.seat.id,
          row: detail.seat.seat_row,
          column: detail.seat.seat_column,
          audience_type: "adult" as const,
          price: parseInt(detail.total_each_ticket, 10),
          seat_type_id: 1,
        }));

        // Add ticket items to cart for display purposes only
        const ticketItems = existingSeats.map((seat) => ({
          type: "ticket" as const,
          id: seat.id,
          name: `${seat.row}${seat.column} - Standard`,
          quantity: 1,
          price: seat.price,
          audience_type: seat.audience_type,
        }));
        cartItems.push(...ticketItems);
      }

      setCart(cartItems);
    }
  }, [order, isOpen, setCart, selectedPaymentMethod]);

  const handleUpdateOrder = async () => {
    if (!order) return;

    try {
      setIsUpdating(true);
      setErrorMessage("");

      // Build order data - matching backend CreateOrderBillDto structure
      const orderData: CreateOrderDto = {
        payment_method_id: parseInt(selectedPaymentMethod),
        total_prices: getTotalPrice(selectedPromotion).toString(),
        promotion_id: selectedPromotion?.id || 1, // Use selected promotion or default to 1
        schedule_id: order.schedule.id,
        customer_id: customerId || order.user?.id || "", // Ensure it's not undefined
        seats:
          order.orderDetails?.map((detail) => {
            // Validate that ticketType exists
            if (!detail.ticketType) {
              console.error("Missing ticketType for detail:", detail);
              throw new Error(
                "Invalid order detail: missing ticket type information"
              );
            }

            // Check if audience_type exists, if not use a default
            const audienceTypeFromBackend = detail.ticketType.audience_type;
            console.log("Audience type from backend:", audienceTypeFromBackend);
            console.log("Full ticketType object:", detail.ticketType);

            // Map audience type to backend enum values
            let audienceType: "adult" | "children" | "student";
            switch (audienceTypeFromBackend) {
              case "child":
                audienceType = "children";
                break;
              case "adult":
                audienceType = "adult";
                break;
              case "student":
                audienceType = "student";
                break;
              case undefined:
              case null:
                console.warn(
                  "Audience type is undefined/null, defaulting to adult"
                );
                audienceType = "adult"; // Default fallback
                break;
              default:
                console.warn(
                  `Unknown audience type: ${audienceTypeFromBackend}, defaulting to adult`
                );
                audienceType = "adult"; // Default fallback
            }

            return {
              id: detail.seat.id.toString(), // Keep existing seats
              audience_type: audienceType,
            };
          }) || [],
        products: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product_id: item.id as number,
            quantity: item.quantity,
          })),
      };

      // Validate required fields before sending
      if (!orderData.customer_id) {
        throw new Error("Customer ID is required");
      }
      if (!order.orderDetails || order.orderDetails.length === 0) {
        throw new Error("Order details not found");
      }
      if (orderData.seats.length === 0) {
        throw new Error("At least one seat must be selected");
      }
      if (!orderData.schedule_id) {
        throw new Error("Schedule ID is required");
      }

      const result = await ordersApi.adminUpdateOrder(order.id, orderData);

      if (
        selectedPaymentMethod !== "1" &&
        result.payUrl &&
        /^https?:\/\//.test(result.payUrl)
      ) {
        window.open(result.payUrl, "_blank");
      }

      // Show confirmation modal instead of immediately closing
      setOrderData({
        id: order.id,
        total_prices: getTotalPrice(selectedPromotion).toString(),
        status: "success",
        created_at: new Date().toISOString(),
        payment_method: {
          name: selectedPaymentMethod === "1" ? "Cash" : "Online Payment",
          type: selectedPaymentMethod === "1" ? "cash" : "online",
        },
        schedule: {
          movie: order.movie,
          show_time: order.schedule.start_time,
          cinema_room: { name: order.cinemaroom.name },
        },
        seats: order.orderDetails?.map((detail) => ({
          seat_row: detail.seat.seat_row,
          seat_column: detail.seat.seat_column,
          audience_type: detail.ticketType.audience_type,
          ticket_type: {
            ticket_name: detail.ticketType.ticket_name,
            price: parseInt(detail.total_each_ticket, 10),
          },
        })),
        orderExtras: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product: { name: item.name, type: "Food & Beverage" },
            quantity: item.quantity,
            unit_price: item.price.toString(),
          })),
        qr_code: undefined,
        customer: order.user
          ? { username: order.user.username, email: order.user.email }
          : undefined,
        promotion: selectedPromotion
          ? {
              title: selectedPromotion.title,
              discount: selectedPromotion.discount ?? 0,
            }
          : undefined,
      });
      setShowConfirmationModal(true);
    } catch (error) {
      console.error("Failed to update order:", error);
      const errorMsg =
        error instanceof Error ? error.message : "Failed to update order";
      setErrorMessage(errorMsg);
      onError(errorMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCloseConfirmation = () => {
    setShowConfirmationModal(false);
    setOrderData(null);
    onSuccess();
    onClose();
  };

  const canProceedToNext = () => {
    console.log("canProceedToNext check:", {
      selectedPaymentMethod,
      cartLength: cart.length,
      cashPaymentConfirmed,
    });

    // For cash payment, require confirmation
    if (selectedPaymentMethod === "1") {
      return cashPaymentConfirmed;
    }
    return selectedPaymentMethod !== "";
  };

  const handleRemoveFromCart = (itemId: string | number) => {
    setCart(cart.filter((item) => item.id !== itemId));
  };

  const handleUpdateCartQuantity = (
    itemId: string | number,
    newQuantity: number
  ) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(itemId);
    } else {
      setCart(
        cart.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const handlePaymentMethodChange = (paymentMethodId: string) => {
    setSelectedPaymentMethod(paymentMethodId);

    // If changing to Cash payment, show confirmation dialog
    if (paymentMethodId === "1") {
      setShowCashConfirmation(true);
      setCashPaymentConfirmed(false); // Reset confirmation when changing to cash
    } else {
      // For non-cash payments, hide confirmation and reset
      setShowCashConfirmation(false);
      setCashPaymentConfirmed(false);
    }
  };

  const handleCashPaymentConfirm = () => {
    setCashPaymentConfirmed(true);
    setShowCashConfirmation(false);
  };

  const handleCashPaymentCancel = () => {
    setShowCashConfirmation(false);
    setCashPaymentConfirmed(false);
    // Revert to previous payment method or default
    setSelectedPaymentMethod("2"); // Default to MoMo
  };

  const handleCustomerIdChange = (newCustomerId: string) => {
    setCustomerId(newCustomerId);
  };

  const handlePromotionSelect = (promotion: Promotion | null) => {
    setSelectedPromotion(promotion);
  };

  if (!isOpen || !order) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-3xl max-w-6xl w-full max-h-[95vh] flex flex-col animate-fade-in-up">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-primary/10 to-transparent flex-shrink-0">
            <div className="flex items-center gap-3">
              <CreditCard className="w-6 h-6 text-blue-500" />
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  Repay Order #{order.id}
                </h2>
                <p className="text-sm text-muted-foreground">
                  Payment & Confirmation • {order.movie.name} at{" "}
                  {order.cinemaroom.name}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isUpdating}
              className="p-2 hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50"
            >
              <X className="w-6 h-6 text-muted-foreground hover:text-foreground" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-1 min-h-0">
            {errorMessage && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-400">{errorMessage}</span>
              </div>
            )}

            <div className="space-y-6">
              {/* Member Benefits Section */}
              <MemberBenefits
                customerId={customerId}
                onCustomerIdChange={handleCustomerIdChange}
                onPromotionSelect={handlePromotionSelect}
                selectedPromotion={selectedPromotion}
              />

              <PaymentMethodSelect
                selectedPaymentMethod={selectedPaymentMethod}
                onPaymentMethodChange={handlePaymentMethodChange}
              />

              {/* Cash Payment Status Indicator */}
              {selectedPaymentMethod === "1" && (
                <div
                  className={`rounded-lg p-4 border ${
                    cashPaymentConfirmed
                      ? "bg-green-50 border-green-200"
                      : "bg-amber-50 border-amber-200"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {cashPaymentConfirmed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-amber-600" />
                      )}
                      <div>
                        <p
                          className={`font-medium ${
                            cashPaymentConfirmed
                              ? "text-green-800"
                              : "text-amber-800"
                          }`}
                        >
                          {cashPaymentConfirmed
                            ? "Cash Payment Confirmed ✓"
                            : "Cash Payment Confirmation Required"}
                        </p>
                        <p
                          className={`text-sm ${
                            cashPaymentConfirmed
                              ? "text-green-700"
                              : "text-amber-700"
                          }`}
                        >
                          {cashPaymentConfirmed
                            ? "Customer payment has been verified and confirmed."
                            : "Please confirm that the customer has paid the full amount before proceeding."}
                        </p>
                      </div>
                    </div>

                    {!cashPaymentConfirmed && (
                      <button
                        onClick={() => setShowCashConfirmation(true)}
                        className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm rounded-lg transition-colors font-medium"
                      >
                        Confirm Payment
                      </button>
                    )}
                  </div>
                </div>
              )}

              <OrderSummary
                selectedMovie={{
                  id: order.movie.id,
                  name: order.movie.name,
                  duration: 120,
                  thumbnail: "",
                  from_date: new Date(),
                  to_date: new Date(),
                }}
                selectedSeats={
                  order.orderDetails?.map((detail) => ({
                    id: detail.seat.id,
                    row: detail.seat.seat_row,
                    column: detail.seat.seat_column,
                    audience_type: detail.ticketType.audience_type as any,
                    price: parseInt(detail.total_each_ticket, 10),
                    seat_type_id: 1,
                  })) || []
                }
                cart={cart}
                selectedSchedule={{
                  id: order.schedule.id,
                  start_movie_time: order.schedule.start_time,
                  end_movie_time: order.schedule.end_time,
                  movie: {
                    id: order.movie.id,
                    name: order.movie.name,
                    duration: 120,
                    thumbnail: "",
                    from_date: new Date(),
                    to_date: new Date(),
                  },
                  cinemaRoom: order.cinemaroom,
                }}
                step="payment"
                updateCartQuantity={handleUpdateCartQuantity}
                isRepaymentMode={true}
                selectedPromotion={selectedPromotion}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center gap-3 p-6 border-t border-border bg-gradient-to-t from-primary/5 to-transparent flex-shrink-0">
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isUpdating}
                className="px-4 py-2 text-muted-foreground hover:text-primary font-semibold rounded-lg transition-colors bg-primary/10 hover:bg-primary/20 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleUpdateOrder}
                disabled={!canProceedToNext() || isUpdating}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Update Order
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cash Payment Confirmation Dialog */}
      {showCashConfirmation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  Cash Payment Confirmation
                </h3>
                <p className="text-sm text-muted-foreground">
                  Confirm customer has paid
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-800 mb-2">
                      Important: Cash Payment Verification
                    </p>
                    <ul className="text-sm text-amber-700 space-y-1">
                      <li>• Verify the customer has paid the full amount</li>
                      <li>• Confirm payment has been received</li>
                      <li>• This will immediately complete the order</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-muted/20 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-foreground">
                    Total Amount:
                  </span>
                  <span className="text-lg font-bold text-primary">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(getTotalPrice(selectedPromotion))}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button
                onClick={handleCashPaymentCancel}
                className="px-4 py-2 text-muted-foreground hover:text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCashPaymentConfirm}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
              >
                Confirm Payment Received
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmationModal && orderData && (
        <EmployeeBookingConfirmationModal
          isOpen={showConfirmationModal}
          onClose={handleCloseConfirmation}
          cart={cart}
          selectedSchedule={{
            id: order.schedule.id,
            start_movie_time: order.schedule.start_time,
            end_movie_time: order.schedule.end_time,
            movie: {
              name: order.movie.name,
              duration: 120,
            },
            cinemaRoom: {
              name: order.cinemaroom.name,
            },
          }}
          selectedMovie={{
            id: order.movie.id,
            name: order.movie.name,
            duration: 120,
          }}
          totalPrice={getTotalPrice(selectedPromotion)}
          customerId={customerId}
          selectedPaymentMethod={selectedPaymentMethod}
          selectedPromotion={
            selectedPromotion
              ? {
                  title: selectedPromotion.title,
                  discount: selectedPromotion.discount || 0,
                }
              : null
          }
          formatCurrency={(amount) =>
            new Intl.NumberFormat("vi-VN", {
              style: "currency",
              currency: "VND",
            }).format(Number(amount))
          }
          formatDate={(dateString) =>
            new Date(dateString).toLocaleString("vi-VN")
          }
        />
      )}
    </>
  );
};
