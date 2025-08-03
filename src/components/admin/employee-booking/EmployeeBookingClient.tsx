"use client";

import { useState } from "react";
import { useEmployeeBooking } from "@/hooks/features/use-employee-booking";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";
import { OrphanSeatWarning } from "@/components/admin/orphan-seat-warning";
import { Promotion } from "@/api/types";
import {
  EmployeeBookingHeader,
  EmployeeBookingSteps,
  MovieScheduleContainer,
  SeatSelection,
  ProductSelection,
  BookingConfirmationContainer,
  OrderSummary,
  EmployeeBookingConfirmationModal,
} from "@/components/admin/employee-booking";
import CoupleSeatWarningModal from "../cinema-rooms/CoupleSeatWarningModal";
import { CashPaymentSuccessModal } from "@/components/features/booking/CashPaymentSuccessModal";
import { SocketErrorBoundary } from "@/components/common/SocketErrorBoundary";

type EmployeeBookingStep = (typeof EMPLOYEE_BOOKING_STEPS)[number];

export function EmployeeBookingClient() {
  // Customer ID state for member score functionality
  const [customerId, setCustomerId] = useState("");
  // Selected promotion state
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null
  );
  // Payment method state
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("1"); // Default to Cash

  // Products will be fetched and transformed by the useEmployeeBooking hook

  const {
    schedules,
    schedulesTimeout,
    selectedDate,
    availableDates,
    handleDateSelection,
    selectedMovie,
    setSelectedMovie,
    selectedSchedule,
    setSelectedSchedule,
    seats,
    products,
    selectedSeats,
    setSelectedSeats,
    cart,
    loading,
    step,
    setStep,
    heldSeats,
    userHeldSeats,
    orphanWarning,
    closeOrphanWarning,
    handleSeatClick,
    addToCart,
    addProductToCart,
    updateCartQuantity,
    getTotalPrice,
    handlePayment,
    resetBooking,
    showConfirmationModal,
    orderData,
    setShowConfirmationModal,
    showCashSuccessModal,
    setShowCashSuccessModal,
    cashOrderData,
    setCashOrderData,
  } = useEmployeeBooking([], []);

  const handleBack = (targetStep: EmployeeBookingStep) => {
    const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(step);
    const targetIndex = EMPLOYEE_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      // When going back to seat selection, restore seats from cart to selectedSeats
      if (targetStep === "seats") {
        const ticketsInCart = cart.filter((item) => item.type === "ticket");
        const restoredSeats = ticketsInCart.map((ticket) => ({
          id: ticket.id as string,
          row: ticket.name.split("-")[0].slice(0, -1), // Extract row from "B7 - Standard"
          column: ticket.name.split("-")[0].slice(-1), // Extract column from "B7 - Standard"
          audience_type: ticket.audience_type || "adult",
          price: ticket.price,
          seat_type_id: 1, // Default seat type, will be updated by actual seat data
        }));
        setSelectedSeats(restoredSeats);
      } else {
        // For other steps, clear selected seats to avoid duplication
        setSelectedSeats([]);
      }
      setStep(targetStep);
    }
  };

  const handleMovieNext = () => {
    setStep("seats");
  };

  const handleSeatNext = () => {
    setStep("products");
  };

  const handleProductNext = () => {
    setStep("payment");
  };

  const handleSeatBack = () => {
    setSelectedSeats([]);
    handleBack("movie");
  };

  const handleProductBack = () => {
    // When going back to seat selection, restore seats from cart to selectedSeats
    const ticketsInCart = cart.filter((item) => item.type === "ticket");
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1), // Extract row from "B7 - Standard"
      column: ticket.name.split("-")[0].slice(-1), // Extract column from "B7 - Standard"
      audience_type: ticket.audience_type || "adult",
      price: ticket.price,
      seat_type_id: 1, // Default seat type, will be updated by actual seat data
    }));
    setSelectedSeats(restoredSeats);
    handleBack("seats");
  };

  const handlePaymentBack = () => {
    setSelectedSeats([]);
    handleBack("products");
  };

  const handleCloseConfirmation = () => {
    setShowConfirmationModal(false);
    resetBooking();
  };

  const handleCloseCashSuccessModal = () => {
    setShowCashSuccessModal(false);
    setCashOrderData(null);
    resetBooking();
  };

  return (
    <SocketErrorBoundary>
      {/* Interactive Header with Reset Button */}
      <EmployeeBookingHeader onReset={resetBooking} />

      {/* Progress Steps */}
      <EmployeeBookingSteps currentStep={step} />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main Content */}
        <div className="xl:col-span-3 space-y-6">
          {/* Step 1: Enhanced Movie Selection */}
          {step === "movie" && (
            <MovieScheduleContainer
              schedules={schedules}
              schedulesTimeout={schedulesTimeout}
              selectedDate={selectedDate || ""}
              availableDates={availableDates}
              selectedMovie={selectedMovie}
              selectedSchedule={selectedSchedule}
              onDateSelection={handleDateSelection}
              onMovieSelect={setSelectedMovie}
              onScheduleSelect={setSelectedSchedule}
              onNext={handleMovieNext}
            />
          )}

          {/* Step 2: Enhanced Seat Selection */}
          {step === "seats" && selectedSchedule && (
            <SeatSelection
              seats={seats}
              selectedSeats={selectedSeats}
              heldSeats={heldSeats}
              userHeldSeats={userHeldSeats}
              cart={cart}
              onSeatClick={handleSeatClick}
              onAddToCart={addToCart}
              onBack={handleSeatBack}
              onNext={handleSeatNext}
            />
          )}

          {/* Step 3: Enhanced Food & Beverages */}
          {step === "products" && (
            <ProductSelection
              products={products}
              onProductAdd={addProductToCart}
              onBack={handleProductBack}
              onNext={handleProductNext}
            />
          )}

          {/* Step 4: Compact Payment & Confirmation */}
          {step === "payment" && (
            <BookingConfirmationContainer
              selectedMovie={selectedMovie}
              selectedSchedule={selectedSchedule}
              cart={cart}
              loading={loading}
              totalPrice={getTotalPrice()}
              customerId={customerId}
              selectedPaymentMethod={selectedPaymentMethod}
              selectedPromotion={selectedPromotion}
              onBack={handlePaymentBack}
              onPayment={(customerId, paymentMethodId) =>
                handlePayment(customerId, paymentMethodId, selectedPromotion)
              }
              onCustomerIdChange={setCustomerId}
              onPaymentMethodChange={setSelectedPaymentMethod}
              onPromotionSelect={setSelectedPromotion}
            />
          )}
        </div>

        <div className="xl:col-span-1 space-y-6">
          <OrderSummary
            selectedMovie={selectedMovie}
            selectedSchedule={selectedSchedule}
            cart={cart}
            selectedSeats={selectedSeats}
            step={step}
            // Navigation functions
            onMovieNext={handleMovieNext}
            onSeatBack={handleSeatBack}
            onSeatNext={handleSeatNext}
            onAddToCart={addToCart}
            onProductBack={handleProductBack}
            onProductNext={handleProductNext}
            onPaymentBack={handlePaymentBack}
            // Payment step props
            loading={loading}
            customerId={customerId}
            selectedPaymentMethod={selectedPaymentMethod}
            selectedPromotion={selectedPromotion}
            onPayment={(customerId, paymentMethodId) =>
              handlePayment(customerId, paymentMethodId, selectedPromotion)
            }
            onCustomerIdChange={setCustomerId}
            onPaymentMethodChange={setSelectedPaymentMethod}
            onPromotionSelect={setSelectedPromotion}
            updateCartQuantity={updateCartQuantity}
          />
        </div>
      </div>

      {/* Orphan Seat Warning Modal */}
      {orphanWarning && (
        <OrphanSeatWarning
          isOpen={orphanWarning.isOpen}
          onClose={closeOrphanWarning}
          // onConfirm={orphanWarning.onConfirm}
          seatId={orphanWarning.seatId}
          orphanSeat={orphanWarning.orphanSeat}
        />
      )}

      {/* Employee Booking Confirmation Modal */}
      {showConfirmationModal && (
        <EmployeeBookingConfirmationModal
          isOpen={showConfirmationModal}
          onClose={handleCloseConfirmation}
          cart={cart}
          selectedSchedule={selectedSchedule}
          selectedMovie={selectedMovie}
          totalPrice={getTotalPrice()}
          customerId={customerId}
          selectedPaymentMethod={selectedPaymentMethod}
          selectedPromotion={selectedPromotion}
          formatCurrency={(amount) =>
            `${parseFloat(String(amount)).toLocaleString('vi-VN')} VND`
          }
          formatDate={(dateString) => new Date(dateString).toLocaleString()}
        />
      )}

      {/* Cash Payment Success Modal */}
      {showCashSuccessModal && cashOrderData && (
        <CashPaymentSuccessModal
          isOpen={showCashSuccessModal}
          onClose={handleCloseCashSuccessModal}
          orderData={cashOrderData}
          formatCurrency={(amount) =>
            `${parseFloat(String(amount)).toLocaleString('vi-VN')} VND`
          }
          formatDate={(dateString) => new Date(dateString).toLocaleString()}
        />
      )}
    </SocketErrorBoundary>
  );
}
