"use client";

import React, { useState, useEffect } from "react";
import { X, CreditCard, AlertCircle, CheckCircle } from "lucide-react";
import { EnhancedOrder, CreateOrderDto, ordersApi } from "@/api/modules/orders";
import { useEmployeeBooking } from "@/hooks/features/use-employee-booking";
import {
  SeatSelection,
  ProductSelection,
  PaymentMethodSelect,
  OrderSummary,
} from "@/components/admin/employee-booking";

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
  const [step, setStep] = useState<"seats" | "products" | "payment">("seats");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("1");
  const [isUpdating, setIsUpdating] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Get employee booking hook - pass empty arrays initially and set up schedule manually
  const {
    seats,
    products,
    selectedSeats,
    setSelectedSeats,
    selectedSchedule,
    setSelectedSchedule,
    cart,
    setCart,
    loading,
    heldSeats,
    userHeldSeats,
    orphanWarning,
    closeOrphanWarning,
    handleSeatClick,
    addToCart,
    addProductToCart,
    updateCartQuantity,
    getTotalPrice,
  } = useEmployeeBooking();

  // Set up the schedule for seat loading when order changes
  useEffect(() => {
    if (order && isOpen) {
      console.log("Setting schedule for repay order:", order.schedule.id);
      console.log("Current selectedSchedule:", selectedSchedule?.id);

      // Only set if different
      if (!selectedSchedule || selectedSchedule.id !== order.schedule.id) {
        // Set the schedule in the booking hook to trigger seat loading
        const scheduleData = {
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
          cinema_room_id: order.cinemaroom.id,
        };

        console.log("Setting schedule data:", scheduleData);
        setSelectedSchedule(scheduleData);
      }
    }
  }, [order, isOpen, selectedSchedule, setSelectedSchedule]);

  // Pre-populate data when order changes and seats are loaded
  useEffect(() => {
    console.log("Pre-populate effect:", {
      hasOrder: !!order,
      isOpen,
      seatsCount: seats.length,
      selectedSeatsCount: selectedSeats.length,
      cartCount: cart.length,
    });

    if (order && isOpen && seats.length > 0) {
      setCustomerId(order.user?.id || "");
      setErrorMessage("");

      // Pre-populate selected seats - only if we haven't set them yet
      if (
        selectedSeats.length === 0 &&
        order.orderDetails &&
        order.orderDetails.length > 0
      ) {
        console.log("Pre-populating seats for order:", order.id);
        const existingSeats = order.orderDetails.map((detail) => {
          // Find the actual seat data to get proper pricing and type info
          const seatData = seats.find((s) => s.id === detail.seat.id);
          return {
            id: detail.seat.id,
            row: detail.seat.seat_row,
            column: detail.seat.seat_column,
            audience_type: "adult" as const,
            price: seatData?.seat_type
              ? parseInt(seatData.seat_type.seat_type_price, 10)
              : parseInt(detail.total_each_ticket, 10),
            seat_type_id: seatData?.seat_type?.id || 1,
          };
        });
        setSelectedSeats(existingSeats);

        // Also add ticket items to cart to match the employee booking flow
        const ticketItems = existingSeats.map((seat) => ({
          type: "ticket" as const,
          id: seat.id,
          name: `${seat.row}${seat.column} - Standard`, // You might want to get actual seat type name
          quantity: 1,
          price: seat.price,
          audience_type: seat.audience_type,
        }));

        // Merge with existing product items
        const existingProductItems = cart.filter(
          (item) => item.type === "product"
        );
        setCart([...ticketItems, ...existingProductItems]);
      }

      // Pre-populate cart with existing products - only once, and merge with ticket items
      if (order.orderExtras && order.orderExtras.length > 0) {
        console.log("Pre-populating cart for order:", order.id);
        const productItems = order.orderExtras.map((extra) => ({
          type: "product" as const,
          id: extra.product.id,
          name: extra.product.name,
          quantity: extra.quantity,
          price: parseFloat(extra.product.price),
        }));

        // Only add product items if cart doesn't already have products
        const existingProductItems = cart.filter(
          (item) => item.type === "product"
        );
        if (existingProductItems.length === 0) {
          const ticketItems = cart.filter((item) => item.type === "ticket");
          setCart([...ticketItems, ...productItems]);
        }
      }

      // Don't reset step here - let user control navigation
    }
  }, [
    order,
    isOpen,
    seats,
    selectedSeats.length,
    cart.length,
    setSelectedSeats,
    setCart,
  ]);

  // Ensure cart has ticket items when seats are selected
  useEffect(() => {
    if (selectedSeats.length > 0) {
      const currentTicketItems = cart.filter((item) => item.type === "ticket");

      // Only update if ticket items don't match selected seats
      if (currentTicketItems.length !== selectedSeats.length) {
        console.log("Syncing cart with selected seats:", selectedSeats.length);
        const ticketItems = selectedSeats.map((seat) => ({
          type: "ticket" as const,
          id: seat.id,
          name: `${seat.row}${seat.column} - Standard`,
          quantity: 1,
          price: seat.price,
          audience_type: seat.audience_type,
        }));

        const existingProductItems = cart.filter(
          (item) => item.type === "product"
        );
        setCart([...ticketItems, ...existingProductItems]);
      }
    }
  }, [selectedSeats, cart, setCart]);

  const handleUpdateOrder = async () => {
    if (!order) return;

    try {
      setIsUpdating(true);
      setErrorMessage("");

      // Build order data - matching backend CreateOrderBillDto structure
      const orderData: CreateOrderDto = {
        payment_method_id: parseInt(selectedPaymentMethod),
        total_prices: getTotalPrice().toString(),
        promotion_id: 1, // Required promotion - using default
        schedule_id: order.schedule.id,
        customer_id: customerId || order.user?.id || "", // Ensure it's not undefined
        seats: selectedSeats.map((seat) => ({
          id: seat.id.toString(), // Ensure it's a string
          audience_type:
            seat.audience_type === "child" ? "children" : seat.audience_type, // Map to backend enum
        })),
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
      if (orderData.seats.length === 0) {
        throw new Error("At least one seat must be selected");
      }
      if (!orderData.schedule_id) {
        throw new Error("Schedule ID is required");
      }

      console.log("=== REPAYMENT PAYLOAD ===");
      console.log("Order ID:", order.id);
      console.log("Complete Order Data:", JSON.stringify(orderData, null, 2));
      console.log("Raw Selected Seats:", selectedSeats);
      console.log("Raw Cart Items:", cart);
      console.log("Total Price:", getTotalPrice());
      console.log("API Endpoint:", `POST /order/admin/update-order/${order.id}`);
      console.log("========================");

      const result = await ordersApi.adminUpdateOrder(order.id, orderData);

      console.log("Order update result:", result);

      if (result.payUrl) {
        window.open(result.payUrl, "_blank");
      }

      onSuccess();
      onClose();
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

  const canProceedToNext = () => {
    console.log("canProceedToNext check:", {
      step,
      selectedSeatsLength: selectedSeats.length,
      selectedPaymentMethod,
      cartLength: cart.length,
    });

    switch (step) {
      case "seats":
        return selectedSeats.length > 0;
      case "products":
        return true;
      case "payment":
        return selectedPaymentMethod !== "";
      default:
        return false;
    }
  };

  const nextStep = () => {
    console.log("nextStep called:", {
      currentStep: step,
      canProceed: canProceedToNext(),
      selectedSeatsLength: selectedSeats.length,
    });

    switch (step) {
      case "seats":
        // Hold seats before proceeding to products
        if (selectedSeats.length > 0) {
          console.log("Holding seats before proceeding to products step");
          addToCart(); // This will hold the seats via socket
        }
        setStep("products");
        break;
      case "products":
        setStep("payment");
        break;
      case "payment":
        handleUpdateOrder();
        break;
    }
  };

  const previousStep = () => {
    switch (step) {
      case "products":
        setStep("seats");
        break;
      case "payment":
        setStep("products");
        break;
    }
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

  if (!isOpen || !order) return null;

  const renderStepContent = () => {
    const scheduleId = order.schedule.id;

    switch (step) {
      case "seats":
        return (
          <SeatSelection
            seats={seats}
            selectedSeats={selectedSeats}
            heldSeats={heldSeats}
            userHeldSeats={userHeldSeats}
            cart={cart}
            onSeatClick={handleSeatClick}
            onAddToCart={() => {
              console.log(
                "onAddToCart called with selectedSeats:",
                selectedSeats.length
              );
              // Ensure cart has ticket items for selected seats
              const ticketItems = selectedSeats.map((seat) => ({
                type: "ticket" as const,
                id: seat.id,
                name: `${seat.row}${seat.column} - Standard`,
                quantity: 1,
                price: seat.price,
                audience_type: seat.audience_type,
              }));

              // Keep existing product items and add/update ticket items
              const existingProductItems = cart.filter(
                (item) => item.type === "product"
              );
              setCart([...ticketItems, ...existingProductItems]);

              console.log("Cart after adding tickets:", [
                ...ticketItems,
                ...existingProductItems,
              ]);

              // Use the employee booking's addToCart function to properly hold seats
              addToCart();

              // Move to next step
              setStep("products");
            }}
            onBack={() => {}}
            onNext={() => {
              console.log(
                "onNext called with selectedSeats:",
                selectedSeats.length
              );
              // Ensure cart has ticket items before proceeding
              if (selectedSeats.length > 0) {
                const ticketItems = selectedSeats.map((seat) => ({
                  type: "ticket" as const,
                  id: seat.id,
                  name: `${seat.row}${seat.column} - Standard`,
                  quantity: 1,
                  price: seat.price,
                  audience_type: seat.audience_type,
                }));

                const existingProductItems = cart.filter(
                  (item) => item.type === "product"
                );
                setCart([...ticketItems, ...existingProductItems]);

                // Use the employee booking's addToCart function to properly hold seats
                addToCart();

                setStep("products");
              }
            }}
          />
        );
      case "products":
        return (
          <ProductSelection
            products={products}
            onProductAdd={addProductToCart}
            onBack={() => setStep("seats")}
            onNext={() => setStep("payment")}
          />
        );
      case "payment":
        return (
          <div className="space-y-6">
            <PaymentMethodSelect
              selectedPaymentMethod={selectedPaymentMethod}
              onPaymentMethodChange={setSelectedPaymentMethod}
            />
            <OrderSummary
              selectedMovie={{
                id: order.movie.id,
                name: order.movie.name,
                duration: 120,
                thumbnail: "",
                from_date: new Date(),
                to_date: new Date(),
              }}
              selectedSeats={selectedSeats}
              cart={cart}
              selectedSchedule={{
                id: scheduleId,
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
                cinema_room_id: order.cinemaroom.id,
              }}
              step="payment"
            />
          </div>
        );
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case "seats":
        return "Update Seat Selection";
      case "products":
        return "Update Products";
      case "payment":
        return "Payment & Confirmation";
      default:
        return "Update Order";
    }
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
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

          {/* Progress Steps */}
          <div className="px-6 py-4 border-b border-border">
            <div className="flex items-center justify-center space-x-8">
              {["seats", "products", "payment"].map((stepName, index) => (
                <div
                  key={stepName}
                  className={`flex items-center space-x-2 ${
                    step === stepName
                      ? "text-blue-500"
                      : "text-muted-foreground"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      step === stepName
                        ? "bg-blue-500 text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span className="font-medium capitalize">{stepName}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(95vh-200px)]">
            {errorMessage && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-400">{errorMessage}</span>
              </div>
            )}

            {renderStepContent()}
          </div>

          {/* Footer */}
          <div className="flex justify-between items-center gap-3 p-6 border-t border-border bg-gradient-to-t from-primary/5 to-transparent">
            <div className="flex gap-3">
              {step !== "seats" && (
                <button
                  onClick={previousStep}
                  disabled={isUpdating}
                  className="px-4 py-2 text-muted-foreground hover:text-primary font-semibold rounded-lg transition-colors bg-primary/10 hover:bg-primary/20 disabled:opacity-50"
                >
                  Previous
                </button>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isUpdating}
                className="px-4 py-2 text-muted-foreground hover:text-primary font-semibold rounded-lg transition-colors bg-primary/10 hover:bg-primary/20 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={nextStep}
                disabled={!canProceedToNext() || isUpdating}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Updating...
                  </>
                ) : step === "payment" ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    Update Order
                  </>
                ) : (
                  "Next"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Orphan Seat Warning */}
      {orphanWarning && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-background border border-border rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Seat Selection Warning
            </h3>
            <p className="text-muted-foreground mb-4">
              Selecting this seat may create an orphan seat. Would you like to
              continue?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeOrphanWarning}
                className="px-4 py-2 text-muted-foreground hover:text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={closeOrphanWarning}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
