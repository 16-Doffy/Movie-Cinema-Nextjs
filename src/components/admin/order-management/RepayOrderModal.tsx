"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Plus,
  Minus,
  ShoppingCart,
} from "lucide-react";
import { EnhancedOrder, RepayOrderDto, ordersApi } from "@/api/modules/orders";
import { useRepayCart } from "@/hooks/features/use-repay-cart";
import {
  PaymentMethodSelect,
  OrderSummary,
  EmployeeBookingConfirmationModal,
  MemberBenefits,
} from "@/components/admin/employee-booking";
import { RepayProductSelection } from "./RepayProductSelection";
import { Promotion } from "@/api/types";
import { CreateOrderDto } from "@/api/modules/orders";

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
  const [previousPaymentMethod, setPreviousPaymentMethod] = useState("1");
  const [isUpdating, setIsUpdating] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [cashPaymentConfirmed, setCashPaymentConfirmed] = useState(false);
  const [showCashConfirmation, setShowCashConfirmation] = useState(false);
  const [showPaidAlreadyConfirmation, setShowPaidAlreadyConfirmation] =
    useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null
  );

  // Step-based navigation
  const [currentStep, setCurrentStep] = useState<"f&b" | "payment-summary">(
    "f&b"
  );

  // Get repayment cart hook
  const {
    cart,
    setCart,
    getTotalPrice,
    products,
    updateProductQuantity,
    loading,
  } = useRepayCart(order?.orderExtras || []);

  // Pre-populate data when order changes
  useEffect(() => {
    console.log("Pre-populate effect:", {
      hasOrder: !!order,
      isOpen,
      cartCount: cart.length,
    });

    if (order && isOpen) {
      setCustomerId(order.customer_id || "");
      setErrorMessage("");
      setCurrentStep("f&b"); // Reset to first step

      // Set default payment method based on order's previous payment method
      // Try to get payment method from transaction data
      let defaultPaymentMethod = "1"; // Default to cash

      if (order.transaction && order.transaction.PaymentMethod) {
        const paymentMethodName =
          order.transaction.PaymentMethod.method_name.toLowerCase();

        // Map payment method names to IDs
        if (paymentMethodName.includes("momo")) {
          defaultPaymentMethod = "2";
        } else if (paymentMethodName.includes("paypal")) {
          defaultPaymentMethod = "3";
        } else if (paymentMethodName.includes("visa")) {
          defaultPaymentMethod = "4";
        } else if (paymentMethodName.includes("vnpay")) {
          defaultPaymentMethod = "5";
        } else if (paymentMethodName.includes("zalopay")) {
          defaultPaymentMethod = "6";
        } else if (paymentMethodName.includes("cash")) {
          defaultPaymentMethod = "1";
        }
      }

      setSelectedPaymentMethod(defaultPaymentMethod);
      setPreviousPaymentMethod(defaultPaymentMethod);

      // Pre-populate promotion if the order had one
      if (order.promotion) {
        setSelectedPromotion({
          id: parseInt(order.promotion.id),
          title: order.promotion.title,
          detail: "",
          code: "",
          discount: "0",
          start_time: null,
          end_time: null,
          exchange: 0,
          is_active: true,
          promotion_type_id: 1,
          promotionType: { id: 1, type: "fixed" },
        });
      } else {
        setSelectedPromotion(null);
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

        // Add tickets to existing cart (products are already handled by useRepayCart)
        setCart((prevCart) => [...prevCart, ...ticketItems]);
      }
    }
  }, [order, isOpen, setCart]); // Removed selectedPaymentMethod from dependencies

  // Handle cash payment confirmation when payment method changes
  useEffect(() => {
    if (selectedPaymentMethod === "1") {
      setCashPaymentConfirmed(true);
    } else {
      setCashPaymentConfirmed(false);
    }
  }, [selectedPaymentMethod]);

  // Navigation functions
  const goToNextStep = () => {
    if (currentStep === "f&b") {
      setCurrentStep("payment-summary");
    }
  };

  const goToPreviousStep = () => {
    if (currentStep === "payment-summary") {
      setCurrentStep("f&b");
    }
  };

  const canProceedToNext = () => {
    if (currentStep === "f&b") {
      // Can always proceed from F&B step
      return true;
    } else if (currentStep === "payment-summary") {
      // Check if payment method is selected and cash payment is confirmed if needed
      if (selectedPaymentMethod === "1" && !cashPaymentConfirmed) {
        return false;
      }
      return true;
    }
    return true;
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case "f&b":
        return "Food & Beverages";
      case "payment-summary":
        return "Payment & Summary";
      default:
        return "Repay Order";
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case "f&b":
        return "Select your food and beverage items";
      case "payment-summary":
        return "Review order and select payment method";
      default:
        return "Payment & Confirmation";
    }
  };

  const handleUpdateOrder = async () => {
    if (!order) return;

    try {
      setIsUpdating(true);
      setErrorMessage("");

      // Build order data - matching backend CreateOrderBillDto structure
      const orderData: CreateOrderDto = {
        payment_method_id: parseInt(selectedPaymentMethod),
        total_prices: getTotalPrice(
          selectedPromotion,
          order.original_tickets
        ).toString(),
        promotion_id:
          selectedPromotion?.id ||
          (order.promotion?.id ? parseInt(order.promotion.id) : 1),
        schedule_id: order.schedule.id,
        customer_id: customerId || order.customer_id || undefined,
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

      if (!order.orderDetails || order.orderDetails.length === 0) {
        throw new Error("Order details not found");
      }
      if (orderData.seats.length === 0) {
        throw new Error("At least one seat must be selected");
      }
      if (!orderData.schedule_id) {
        throw new Error("Schedule ID is required");
      }

      const result = await ordersApi.adminRepayOrder(order.id, orderData);

      // Check if the selected payment method is cash
      const isCashPayment = selectedPaymentMethod === "1";

      if (isCashPayment) {
        // For cash payments, show confirmation modal
        setOrderData({
          id: order.id,
          total_prices: getTotalPrice(
            selectedPromotion,
            order.original_tickets
          ).toString(),
          status: "success",
          created_at: new Date().toISOString(),
          payment_method: {
            name: "Cash",
            type: "cash",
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
      } else {
        // For online payments, let backend handle redirects
        if (result.payUrl && /^https?:\/\//.test(result.payUrl)) {
          // Redirect to payment gateway
          window.location.href = result.payUrl;
        } else {
          // If no payUrl, let backend handle the redirect
          // This should not happen in normal flow, but just in case
          console.log(
            "Online payment completed without payUrl, letting backend handle redirect"
          );
          window.location.reload();
        }
      }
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
    // Check if changing from online to cash payment
    const isChangingToCash = paymentMethodId === "1";
    const wasOnlinePayment = previousPaymentMethod !== "1";

    if (isChangingToCash && wasOnlinePayment) {
      // Show "PAID ALREADY" confirmation modal for staff
      setShowPaidAlreadyConfirmation(true);
      // Don't change payment method yet - wait for confirmation
      return;
    }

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

  const handlePaidAlreadyConfirm = () => {
    setShowPaidAlreadyConfirmation(false);
    setSelectedPaymentMethod("1"); // Change to cash payment
    setCashPaymentConfirmed(true); // Auto-confirm cash payment
  };

  const handlePaidAlreadyCancel = () => {
    setShowPaidAlreadyConfirmation(false);
    // Keep the current payment method (don't change to cash)
  };

  const handleCustomerIdChange = (newCustomerId: string) => {
    setCustomerId(newCustomerId);
  };

  const handlePromotionSelect = (promotion: Promotion | null) => {
    setSelectedPromotion(promotion);
  };

  const handleProductQuantityChange = (
    productId: number,
    newQuantity: number
  ) => {
    updateProductQuantity(productId, newQuantity);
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
                  {getStepTitle()} • {order.movie.name} at{" "}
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

            {/* Progress Bar */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center space-x-8">
                {/* Step 1: Food & Beverages */}
                <div
                  className={`flex items-center ${
                    currentStep === "f&b" ? "text-orange-400" : "text-gray-500"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      currentStep === "f&b"
                        ? "border-orange-500 bg-gradient-to-br from-orange-500/20 to-orange-600/20 text-orange-300 shadow-lg shadow-orange-500/25"
                        : "border-gray-600 bg-gray-800/50 text-gray-400"
                    }`}
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div className="ml-3">
                    <div className="font-semibold text-sm">
                      Food & Beverages
                    </div>
                    <div className="text-xs opacity-75">Select items</div>
                  </div>
                </div>

                {/* Progress Line */}
                <div className="w-16 h-0.5 bg-gradient-to-r from-gray-600 to-gray-600 relative">
                  <div
                    className={`absolute inset-0 h-full transition-all duration-500 ${
                      currentStep === "payment-summary"
                        ? "bg-gradient-to-r from-orange-500 to-orange-600"
                        : "bg-gradient-to-r from-gray-600 to-gray-600"
                    }`}
                  />
                </div>

                {/* Step 2: Payment & Summary */}
                <div
                  className={`flex items-center ${
                    currentStep === "payment-summary"
                      ? "text-orange-400"
                      : "text-gray-500"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      currentStep === "payment-summary"
                        ? "border-orange-500 bg-gradient-to-br from-orange-500/20 to-orange-600/20 text-orange-300 shadow-lg shadow-orange-500/25"
                        : "border-gray-600 bg-gray-800/50 text-gray-400"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="ml-3">
                    <div className="font-semibold text-sm">
                      Payment & Summary
                    </div>
                    <div className="text-xs opacity-75">Review & pay</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step Content */}
            {currentStep === "f&b" && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-white via-orange-100 to-orange-200 bg-clip-text text-transparent">
                    Food & Beverages
                  </h3>
                  <p className="text-sm text-orange-300">
                    Select your food and beverage items
                  </p>
                </div>

                <RepayProductSelection
                  products={products}
                  loading={loading}
                  originalOrderExtras={order.orderExtras || []}
                  onProductQuantityChange={handleProductQuantityChange}
                  currentCart={cart}
                />
              </div>
            )}

            {currentStep === "payment-summary" && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Payment & Summary
                  </h3>
                  <p className="text-muted-foreground">
                    Review order and select payment method
                  </p>
                </div>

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

                {/* Order Summary */}
                <OrderSummary
                  selectedMovie={{
                    id: order.movie.id,
                    name: order.movie.name,
                    duration: order.movie.duration,
                    thumbnail: "",
                    from_date: new Date(),
                    to_date: new Date(),
                  }}
                  selectedSeats={
                    order.orderDetails?.map((detail) => {
                      // In repayment mode, calculate original ticket price per seat
                      // by dividing the total original tickets by the number of tickets
                      // order.original_tickets contains the REAL original price (before promotion)
                      const originalTicketTotal = parseFloat(
                        order.original_tickets || "0"
                      );
                      const numberOfTickets = order.orderDetails?.length || 1;
                      const originalPricePerTicket = Math.round(
                        originalTicketTotal / numberOfTickets
                      );

                      // Debug logging to understand the calculation
                      console.log("=== TICKET PRICE DEBUG ===");
                      console.log(
                        "detail.total_each_ticket:",
                        detail.total_each_ticket,
                        "(promoted price)"
                      );
                      console.log(
                        "order.original_tickets:",
                        order.original_tickets,
                        "(real original price)"
                      );
                      console.log(
                        "originalPricePerTicket:",
                        originalPricePerTicket,
                        "(calculated original price per ticket)"
                      );
                      console.log("detail.ticketType:", detail.ticketType);
                      console.log("detail.seat:", detail.seat);
                      console.log("order.orderDetails:", order.orderDetails);
                      console.log("==========================");

                      return {
                        id: detail.seat.id,
                        row: detail.seat.seat_row,
                        column: detail.seat.seat_column,
                        audience_type: detail.ticketType.audience_type as any,
                        price: originalPricePerTicket, // Use REAL original price (before promotion)
                        seat_type_id: 1,
                      };
                    }) || []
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
            )}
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

              {/* Previous Step Button */}
              {currentStep !== "f&b" && (
                <button
                  onClick={goToPreviousStep}
                  disabled={isUpdating}
                  className="px-4 py-2 text-primary/80 font-semibold rounded-lg transition-colors bg-foreground hover:bg-primary/20 disabled:opacity-50"
                >
                  ← Previous
                </button>
              )}
            </div>

            <div className="flex gap-3">
              {/* Next Step Button */}
              {currentStep === "f&b" && (
                <button
                  onClick={goToNextStep}
                  disabled={!canProceedToNext() || isUpdating}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/80 hover:to-primary text-white font-semibold rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  Next Step →
                </button>
              )}

              {/* Final Update Order Button */}
              {currentStep === "payment-summary" && (
                <button
                  onClick={handleUpdateOrder}
                  disabled={!canProceedToNext() || isUpdating}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {isUpdating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Update Order -{" "}
                      {getTotalPrice(
                        selectedPromotion,
                        order?.original_tickets
                      ).toLocaleString("vi-VN")}{" "}
                      VND
                    </>
                  )}
                </button>
              )}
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

      {/* PAID ALREADY Confirmation Dialog */}
      {showPaidAlreadyConfirmation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  Payment Method Change
                </h3>
                <p className="text-sm text-muted-foreground">
                  Confirm customer has already paid
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-blue-800 mb-2">
                      Important: Customer Payment Verification
                    </p>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>
                        • Customer is changing from online to cash payment
                      </li>
                      <li>
                        • Verify the customer has already paid the full amount
                      </li>
                      <li>• Confirm payment has been received in cash</li>
                      <li>• This will complete the order with cash payment</li>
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
                onClick={handlePaidAlreadyCancel}
                className="px-4 py-2 text-muted-foreground hover:text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePaidAlreadyConfirm}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                Confirm Paid Already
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
