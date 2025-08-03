"use client";

import { useState } from "react";
import { useUserBooking } from "@/hooks/features/use-user-booking";
import { isMovieActive } from "@/hooks/features/use-movies";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";
import { OrphanSeatWarning } from "@/components/admin/orphan-seat-warning";
import {
  UserBookingHeader,
  UserBookingSteps,
  MovieScheduleContainer,
  SeatSelection,
  ProductSelection,
  UserPromotionSelection,
  BookingConfirmationContainer,
  OrderSummary,
} from "@/components/features/booking";
import { Movie } from "@/api/modules/movies";
import { Product } from "@/api/modules/products";
import { UserOrphanSeatWarning } from "@/components/features/booking/UserOrphanSeatWarning";

type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

interface UserBookingClientProps {
  initialMovies?: Movie[];
  initialProducts?: Product[];
}

export function UserBookingClient({
  initialMovies = [],
  initialProducts = [],
}: UserBookingClientProps) {
  // Customer ID state for member score functionality
  const [customerId, setCustomerId] = useState("");
  // Selected promotion state
  const [selectedPromotion, setSelectedPromotion] = useState<any>(null);
  // Payment method state
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("2"); // Default to MoMo (first online payment)

  // Filter movies to only show currently active ones (from_date <= now <= to_date)
  const activeMovies = initialMovies.filter(
    (movie) => isMovieActive(movie as any) // Type conversion needed since Movie and EmployeeBookingMovie have slight differences
  );

  // Filter and transform products to match EmployeeBookingProduct interface
  const transformedProducts = initialProducts
    .filter(
      (
        product
      ): product is Required<
        Pick<Product, "id" | "name" | "price" | "category" | "type">
      > &
        Product =>
        product.id !== undefined &&
        product.name !== undefined &&
        product.price !== undefined &&
        product.category !== undefined &&
        product.type !== undefined
    )
    .map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      type: product.type,
      discount: product.discount || null,
    }));

  const {
    movies,
    schedules,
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
  } = useUserBooking(activeMovies, transformedProducts);

  const handleBack = (targetStep: UserBookingStep) => {
    const currentIndex = USER_BOOKING_STEPS.indexOf(step);
    const targetIndex = USER_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      // When going back to seat selection, restore seats from cart to selectedSeats
      if (targetStep === "seats") {
        const ticketsInCart = cart.cart.filter((item: any) => item.type === "ticket");
        const restoredSeats = ticketsInCart.map((ticket: any) => ({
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
      setStep(targetStep as any);
    }
  };

  const handleMovieNext = () => {
    setStep("seats");
  };

  const handleSeatNext = () => {
    setStep("products");
  };

  const handleProductNext = () => {
    console.log("🚀 Moving to payment step...");
    setStep("payment" as any);
  };

  const handleSeatBack = () => {
    setSelectedSeats([]);
    handleBack("movie");
  };

  const handleProductBack = () => {
    // When going back to seat selection, restore seats from cart to selectedSeats
    const ticketsInCart = cart.cart.filter((item: any) => item.type === "ticket");
    const restoredSeats = ticketsInCart.map((ticket: any) => ({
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
      <UserBookingHeader onReset={resetBooking} />

      {/* Progress Steps */}
      <UserBookingSteps currentStep={step} />



      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main Content */}
        <div className="xl:col-span-3 space-y-6">
          {/* Step 1: Enhanced Movie Selection */}
          {step === "movie" && (
            <MovieScheduleContainer
              movies={movies.movies}
              schedules={schedules}
              schedulesTimeout={null}
              selectedDate={""}
              availableDates={[]}
              selectedMovie={selectedMovie}
              selectedSchedule={selectedSchedule}
              onDateSelection={() => {}}
              onMovieSelect={setSelectedMovie}
              onScheduleSelect={setSelectedSchedule}
              onNext={handleMovieNext}
            />
          )}

          {/* Step 2: Enhanced Seat Selection */}
          {step === "seats" && selectedSchedule && (
            <SeatSelection
              seats={seats.seats}
              selectedSeats={selectedSeats}
              heldSeats={heldSeats}
              userHeldSeats={userHeldSeats}
              cart={cart.cart}
              onSeatClick={handleSeatClick}
              onAddToCart={addToCart}
              onBack={handleSeatBack}
              onNext={handleSeatNext}
            />
          )}

          {/* Step 3: Product Selection */}
          {step === "products" && (
            <ProductSelection
              products={products.products}
              cart={cart.cart}
              onAddToCart={addProductToCart}
              onUpdateQuantity={updateCartQuantity}
              onBack={handleProductBack}
              onNext={handleProductNext}
            />
          )}



          {/* Step 5: Payment Confirmation */}
          {step === "payment" && (
            <div>
              <BookingConfirmationContainer
                customerId={customerId}
                setCustomerId={setCustomerId}
                selectedPaymentMethod={selectedPaymentMethod}
                setSelectedPaymentMethod={setSelectedPaymentMethod}
                onConfirm={() => handlePayment(customerId, selectedPaymentMethod, selectedPromotion)}
                onBack={handlePaymentBack}
                selectedPromotion={selectedPromotion}
                onPromotionSelect={setSelectedPromotion}
              />
            </div>
          )}
        </div>

        {/* Sidebar - Order Summary */}
        <div className="space-y-6">
          <OrderSummary
            cart={cart.cart}
            updateQuantity={updateCartQuantity}
            getTotalPrice={getTotalPrice}
            selectedPromotion={selectedPromotion}
          />
        </div>
      </div>

      {/* Orphan Seat Warning Modal */}
      {orphanWarning && (
        <UserOrphanSeatWarning
          isOpen={true}
          seatId={orphanWarning.seatId}
          orphanSeat={orphanWarning.orphanSeat}
          alternatives={orphanWarning.alternatives}
          onClose={closeOrphanWarning}
          onConfirm={() => {}}
        />
      )}
    </>
  );
} 