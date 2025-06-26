"use client";

import { useEmployeeBooking } from "@/hooks/features/use-employee-booking";
import { EMPLOYEE_BOOKING_STEPS } from "@/constants/employee-booking";
import { OrphanSeatWarning } from "@/components/admin/orphan-seat-warning";
import {
  EmployeeBookingHeader,
  EmployeeBookingSteps,
  MovieSelection,
  SeatSelection,
  ProductSelection,
  PaymentConfirmation,
  OrderSummary,
} from "@/components/admin/employee-booking";
import { Movie } from "@/api/modules/movies";
import { Product } from "@/api/modules/products";

type EmployeeBookingStep = (typeof EMPLOYEE_BOOKING_STEPS)[number];

interface EmployeeBookingClientProps {
  initialMovies?: Movie[];
  initialProducts?: Product[];
}

export function EmployeeBookingClient({ 
  initialMovies = [], 
  initialProducts = [] 
}: EmployeeBookingClientProps) {
  const {
    movies,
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
    seatTypes,
    products,
    selectedSeats,
    setSelectedSeats,
    cart,
    setCart,
    loading,
    step,
    setStep,
    heldSeats,
    socketConnected,
    orphanWarning,
    closeOrphanWarning,
    handleSeatClick,
    handleSeatTypeChange,
    addToCart,
    addProductToCart,
    updateCartQuantity,
    getTotalPrice,
    handlePayment,
    resetBooking,
  } = useEmployeeBooking(initialMovies, initialProducts);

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

  return (
    <>
      {/* Interactive Header with Reset Button */}
      <EmployeeBookingHeader onReset={resetBooking} />

      {/* Progress Steps */}
      <EmployeeBookingSteps currentStep={step} />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main Content */}
        <div className="xl:col-span-3 space-y-6">
          {/* Step 1: Enhanced Movie Selection */}
          {step === "movie" && (
            <MovieSelection
              movies={movies}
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
            <PaymentConfirmation
              selectedMovie={selectedMovie}
              selectedSchedule={selectedSchedule}
              cart={cart}
              loading={loading}
              totalPrice={getTotalPrice()}
              onBack={handlePaymentBack}
              onPayment={handlePayment}
            />
          )}
        </div>

        {/* Enhanced Order Summary Sidebar */}
        <div className="space-y-6">
          <OrderSummary
            selectedMovie={selectedMovie}
            selectedSchedule={selectedSchedule}
            cart={cart}
            selectedSeats={selectedSeats}
            step={step}
          />
        </div>
      </div>

      {/* Orphan Seat Warning Modal */}
      {orphanWarning && (
        <OrphanSeatWarning
          isOpen={orphanWarning.isOpen}
          onClose={closeOrphanWarning}
          onConfirm={orphanWarning.onConfirm}
          seatId={orphanWarning.seatId}
          orphanSeat={orphanWarning.orphanSeat}
          alternatives={orphanWarning.alternatives}
          isNearSoldOut={orphanWarning.isNearSoldOut}
        />
      )}
    </>
  );
}
