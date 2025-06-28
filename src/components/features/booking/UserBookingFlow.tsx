"use client";

import { useUserBooking } from "@/hooks/features/use-user-booking";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";
import { OrphanSeatWarning } from "@/components/admin/orphan-seat-warning";
import {
  UserBookingHeader,
  UserBookingSteps,
  MovieSelection,
  SeatSelection,
  FoodSelection,
  PaymentConfirmation,
  BookingSummary,
} from "@/components/features/booking";
import { Movie } from "@/api/modules/movies";
import { Product } from "@/api/modules/products";

type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

interface UserBookingFlowProps {
  initialMovies?: Movie[];
  initialProducts?: Product[];
}

export function UserBookingFlow({ 
  initialMovies = [], 
  initialProducts = [] 
}: UserBookingFlowProps) {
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
  } = useUserBooking(initialMovies, initialProducts);

  const handleBack = (targetStep: UserBookingStep) => {
    const currentIndex = USER_BOOKING_STEPS.indexOf(step);
    const targetIndex = USER_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      // When going back to seat selection, restore seats from cart to selectedSeats
      if (targetStep === "seats") {
        const ticketsInCart = cart.filter((item) => item.type === "ticket");
        const restoredSeats = ticketsInCart.map((ticket) => ({
          id: ticket.id as string,
          row: ticket.name.split("-")[0].slice(0, -1),
          column: ticket.name.split("-")[0].slice(-1),
          audience_type: ticket.audience_type || "adult",
          price: ticket.price,
          seat_type_id: ticket.seat_type_id ?? 1,
          seat_type: ticket.seat_type ?? undefined,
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

  const handleFoodNext = () => {
    setStep("payment");
  };

  const handleSeatBack = () => {
    setSelectedSeats([]);
    handleBack("movie");
  };

  const handleFoodBack = () => {
    // When going back to seat selection, restore seats from cart to selectedSeats
    const ticketsInCart = cart.filter((item) => item.type === "ticket");
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1),
      column: ticket.name.split("-")[0].slice(-1),
      audience_type: ticket.audience_type || "adult",
      price: ticket.price,
      seat_type_id: ticket.seat_type_id ?? 1,
      seat_type: ticket.seat_type ?? undefined,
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
      <UserBookingHeader onReset={resetBooking} />

      {/* Progress Steps */}
      <UserBookingSteps currentStep={step} />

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
            <FoodSelection
              products={products}
              onProductAdd={addProductToCart}
              onBack={handleFoodBack}
              onNext={handleFoodNext}
            />
          )}

          {/* Step 4: Compact Payment & Confirmation */}
          {step === "payment" && (
            <PaymentConfirmation
              selectedMovie={selectedMovie}
              selectedSchedule={selectedSchedule}
              cart={cart}
              selectedSeats={selectedSeats}
              loading={loading}
              totalPrice={getTotalPrice()}
              onBack={handlePaymentBack}
              onPayment={handlePayment}
            />
          )}
        </div>

        {/* Enhanced Order Summary Sidebar */}
        <div className="space-y-6">
          <BookingSummary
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