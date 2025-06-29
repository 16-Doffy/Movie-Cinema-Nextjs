"use client";

import { useState } from "react";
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
import { EmployeeBookingMovie, EmployeeBookingProduct } from "@/types/index";

type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

interface UserBookingFlowProps {
  initialMovies?: EmployeeBookingMovie[];
  initialProducts?: EmployeeBookingProduct[];
}

export function UserBookingFlow({ 
  initialMovies = [], 
  initialProducts = [] 
}: UserBookingFlowProps) {
  // Sử dụng logic mới (giống admin)
  const booking = useUserBooking(initialMovies, initialProducts);
  const [customerId, setCustomerId] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("1");

  if (!booking || !USER_BOOKING_STEPS) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="container mx-auto py-8">
        <UserBookingHeader onReset={booking.resetBooking} />
        <div className="mt-8">
          <UserBookingSteps currentStep={booking.step} />
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {booking.step === "movie" && (
              <MovieSelection
                movies={booking.movies.movies}
                schedules={booking.schedules.schedules}
                schedulesTimeout={booking.schedules.timeout}
                selectedDate={booking.schedules.selectedDate}
                availableDates={booking.schedules.availableDates}
                selectedMovie={booking.movies.selectedMovie}
                selectedSchedule={booking.schedules.selectedSchedule}
                onDateSelection={booking.schedules.handleDateSelection}
                onMovieSelect={booking.movies.setSelectedMovie}
                onScheduleSelect={booking.schedules.setSelectedSchedule}
                onNext={booking.handleMovieNext}
              />
            )}
            {booking.step === "seats" && (
              <SeatSelection
                seats={booking.seats.seats}
                selectedSeats={booking.seats.selectedSeats}
                heldSeats={booking.seats.heldSeats}
                cart={booking.cart.cart}
                onSeatClick={booking.handleSeatClick}
                onAddToCart={booking.addToCart}
                onBack={booking.handleSeatBack}
                onNext={booking.handleSeatNext}
              />
            )}
            {booking.step === "products" && (
              <FoodSelection
                products={booking.products.products}
                onProductAdd={booking.addProductToCart}
                onNext={booking.handleProductNext}
                onBack={booking.handleProductBack}
              />
            )}
            {booking.step === "payment" && (
              <PaymentConfirmation
                selectedMovie={booking.movies.selectedMovie}
                selectedSchedule={booking.schedules.selectedSchedule}
                cart={booking.cart.cart}
                loading={false}
                totalPrice={booking.getTotalPrice()}
                customerId={customerId}
                selectedPaymentMethod={selectedPaymentMethod}
                onBack={booking.handlePaymentBack}
                onPayment={booking.handlePayment}
                onCustomerIdChange={setCustomerId}
                onPaymentMethodChange={setSelectedPaymentMethod}
              />
            )}
          </div>
          <div className="lg:col-span-1">
            <BookingSummary
              selectedMovie={booking.movies.selectedMovie}
              selectedSchedule={booking.schedules.selectedSchedule}
              cart={booking.cart.cart}
              selectedSeats={booking.seats.selectedSeats}
              step={booking.step}
            />
          </div>
        </div>
        {booking.orphanWarning && (
          <OrphanSeatWarning
            isOpen={true}
            seatId={booking.orphanWarning.seatId}
            orphanSeat={booking.orphanWarning.orphanSeat}
            alternatives={booking.orphanWarning.alternatives}
            isNearSoldOut={booking.orphanWarning.isNearSoldOut}
            onConfirm={booking.orphanWarning.onConfirm}
            onClose={booking.closeOrphanWarning}
          />
        )}
      </div>
    </div>
  );
} 