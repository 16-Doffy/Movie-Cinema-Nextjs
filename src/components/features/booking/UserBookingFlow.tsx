"use client";

import { useState, useEffect } from "react";

import { USER_BOOKING_STEPS } from "@/constants/user-booking";
import { UserOrphanSeatWarning } from "@/components/features/booking/UserOrphanSeatWarning";
import {
  UserBookingHeader,
  UserBookingSteps,
  MovieSelection,
  SeatSelection,
  FoodSelection,
  PaymentConfirmation,
  BookingSummary,
} from "@/components/features/booking";
import { EmployeeBookingMovie, EmployeeBookingProduct } from "@/api/types";
import { ordersApi } from '@/api/modules/orders';
import { UserPromotionSelection } from "./UserPromotionSelection";
import { useUserBooking } from "@/hooks/features/use-user-booking";

type UserBookingStep = (typeof USER_BOOKING_STEPS)[number];

interface UserBookingFlowProps {
  initialMovies?: EmployeeBookingMovie[];
  initialProducts?: EmployeeBookingProduct[];
  preSelectedMovieId?: string;
}

export function UserBookingFlow({ 
  initialMovies = [], 
  initialProducts = [],
  preSelectedMovieId
}: UserBookingFlowProps) {
  // Sử dụng logic mới (giống admin)
  const booking = useUserBooking(initialMovies, initialProducts);

  // Nếu selectedPaymentMethod là cash, tự động chuyển sang online đầu tiên
  useEffect(() => {
    const loadUserPaymentMethods = async () => {
      if (booking.selectedPaymentMethod === "1") {
        try {
          const userPaymentMethods = await ordersApi.getUserPaymentMethods();
          if (userPaymentMethods.length > 0) {
            booking.setSelectedPaymentMethod(userPaymentMethods[0].id);
          }
        } catch (error) {
          console.error('Failed to load user payment methods:', error);
        }
      }
    };
    
    loadUserPaymentMethods();
  }, [booking.selectedPaymentMethod]);

  // Tự động chọn phim khi có preSelectedMovieId
  useEffect(() => {
    if (preSelectedMovieId && booking.movies.filteredMovies.length > 0) {
      const movieToSelect = booking.movies.filteredMovies.find(
        movie => movie.id.toString() === preSelectedMovieId
      );
      if (movieToSelect && !booking.movies.selectedMovie) {
        booking.movies.setSelectedMovie(movieToSelect);
      }
    }
  }, [preSelectedMovieId, booking.movies.filteredMovies, booking.movies.selectedMovie, booking.movies.setSelectedMovie]);

  if (!booking || !USER_BOOKING_STEPS) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-4 sm:py-8">
        <UserBookingHeader onReset={booking.resetBooking} />
        <div className="mt-6 sm:mt-10">
          <UserBookingSteps currentStep={booking.step} />
        </div>
        <div className="mt-4 sm:mt-8 grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
          <div className="lg:col-span-2 order-2 lg:order-1">
            {booking.step === "movie" && (
              <MovieSelection
                movies={booking.movies.filteredMovies}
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
                cart={booking.cart.cart}
                onProductAdd={booking.addProductToCart}
                onProductRemove={booking.removeProductFromCart}
                onQuantityChange={booking.updateProductQuantity}
                onNext={booking.handleProductNext}
                onBack={booking.handleProductBack}
                totalPrice={booking.getTotalPrice()}
                discountAmount={booking.getDiscountAmount()}
                selectedPromotion={booking.selectedPromotion}
              />
            )}
            {booking.step === "promotion" && (
              <UserPromotionSelection
                onBack={booking.handlePromotionBack}
                onNext={booking.handlePromotionNext}
                onPromotionSelect={booking.setSelectedPromotion}
                selectedPromotion={booking.selectedPromotion}
                totalPrice={booking.getTotalPrice()}
                discountAmount={booking.getDiscountAmount()}
              />
            )}
            {booking.step === "payment" && (
              <PaymentConfirmation
                selectedMovie={booking.movies.selectedMovie}
                selectedSchedule={booking.schedules.selectedSchedule}
                cart={booking.cart.cart}
                loading={false}
                totalPrice={booking.getTotalPrice()}
                customerId={booking.customerId}
                selectedPaymentMethod={booking.selectedPaymentMethod}
                selectedPromotion={booking.selectedPromotion}
                onBack={booking.handlePaymentBack}
                onPayment={booking.handlePayment}
                onCustomerIdChange={booking.setCustomerId}
                onPaymentMethodChange={booking.setSelectedPaymentMethod}
              />
            )}
          </div>
          {/* Order Summary - Hidden on mobile, shown on desktop */}
          <div className="hidden lg:block lg:col-span-1 order-1 lg:order-2">
            <BookingSummary
              selectedMovie={booking.movies.selectedMovie}
              selectedSchedule={booking.schedules.selectedSchedule}
              cart={booking.cart.cart}
              selectedSeats={booking.seats.selectedSeats}
              step={booking.step}
              selectedPromotion={booking.selectedPromotion}
              getTotalPrice={booking.getTotalPrice}
              getDiscountAmount={booking.getDiscountAmount}
            />
          </div>
        </div>
        {booking.orphanWarning && (
          <UserOrphanSeatWarning
            isOpen={true}
            seatId={booking.orphanWarning.seatId}
            orphanSeat={booking.orphanWarning.orphanSeat}
            alternatives={booking.orphanWarning.alternatives}
            onClose={booking.closeOrphanWarning}
            onConfirm={booking.orphanWarning.onConfirm}
          />
        )}
      </div>
    </div>
  );
}