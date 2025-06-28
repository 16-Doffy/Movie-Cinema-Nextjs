import React, { useEffect } from "react";
import { useMovies } from "./use-movies";
import { useSchedules } from "./use-schedules";
import { useSeats } from "./use-seats";
import { useProducts } from "./use-products";
import { useCart } from "./use-cart";
import { useSocket } from "./use-socket";
import { useUserBookingFlow } from "./use-user-booking-flow";
import { usePayment } from "./use-payment";
import {
  UserBookingSeat,
  UserBookingMovie,
  UserBookingProduct,
} from "@/constants/user-booking";

/**
 * Main hook that orchestrates the user booking flow
 * Following Single Responsibility Principle by composing smaller focused hooks
 */
export function useUserBooking(
  initialMovies: any[] = [],
  initialProducts: any[] = []       
) {
  // Individual domain hooks
  const movies = useMovies(initialMovies);
  const schedules = useSchedules(movies.selectedMovie?.id || null);
  const seats = useSeats(schedules.selectedSchedule?.id || null);
  const products = useProducts(initialProducts);
  const cart = useCart();
  const socket = useSocket();
  const flow = useUserBookingFlow();
  const payment = usePayment();

  // Setup socket listeners for real-time seat updates
  useEffect(() => {
    const cleanup = socket.setupSeatListeners(
      // Seat hold update
      (data) => {
        console.log("[SOCKET] seat_hold_update", data);
        seats.updateSeatStatus(data.seatIds, "reserved");
        seats.updateHeldSeats(data.seatIds, "add");
      },
      // Seat cancel hold update
      (data) => {
        console.log("[SOCKET] seat_cancel_hold_update", data);
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");
      },
      // Seat booked update
      (data) => {
        console.log("[SOCKET] seat_booked_update", data);
        seats.updateSeatStatus(data.seatIds, "occupied");
        seats.updateHeldSeats(data.seatIds, "remove");
      },
      // Joined room
      (data) => {
        console.log("[SOCKET] joined_room", data);
      },
      // Error
      (data) => {
        console.error("[SOCKET] error", data);
        alert(`Socket error: ${data.msg}`);
      }
    );

    return cleanup;
  }, []);

  // Join schedule room when schedule changes
  useEffect(() => {
    if (schedules.selectedSchedule) {
      socket.joinSchedule(schedules.selectedSchedule.id);
    }
  }, [schedules.selectedSchedule]);

  // Seat selection logic with orphan checking
  const handleSeatClick = (seat: any) => {
    const isSelected = seats.selectedSeats.some((s) => s.id === seat.id);
    const isHeld = seats.heldSeats.includes(seat.id);
    // Block if seat is occupied or held by others (not selected by user)
    if (seat.status === "occupied" || (isHeld && !isSelected)) return;

    if (isSelected) {
      // Deselect seat
      seats.setSelectedSeats(seats.selectedSeats.filter((s) => s.id !== seat.id));
      cart.removeFromCart(seat.id);
      if (isHeld && schedules.selectedSchedule) {
        socket.releaseSeats(schedules.selectedSchedule.id, [seat.id]);
        seats.updateHeldSeats([seat.id], "remove");
      }
    } else {
      // Select seat
      if (!seat.seat_type || typeof seat.seat_type.seat_type_price === "undefined") {
        console.error("Seat is missing pricing information:", seat);
        return;
      }
      const newSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column.toString(),
        audience_type: "adult" as const,
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
        seat_type: seat.seat_type,
      };
      seats.setSelectedSeats([...seats.selectedSeats, newSeat]);
      if (!isHeld && schedules.selectedSchedule) {
        socket.holdSeats(schedules.selectedSchedule.id, [seat.id]);
        seats.updateHeldSeats([seat.id], "add");
      }
    }
  };

  // Add seats to cart and proceed to next step
  const addToCart = () => {
    console.log("[useUserBooking] addToCart được gọi");
    if (!schedules.selectedSchedule || seats.selectedSeats.length === 0) {
      alert("Please select seats first");
      return;
    }
    // Log selectedSeats trước khi add
    console.log("[Booking] selectedSeats trước khi addToCart:", seats.selectedSeats);
    // Hold seats via Socket.IO (redundant, but safe)
    const selectedSeatIds = seats.selectedSeats.map((seat) => seat.id);
    socket.holdSeats(schedules.selectedSchedule.id, selectedSeatIds);
    cart.addTicketsToCart(seats.selectedSeats, seats.seatTypes);
    // Log cart sau khi add
    console.log("[Booking] cart sau khi addToCart:", cart.cart);
    // Do NOT clear selectedSeats or heldSeats here
    console.log("[useUserBooking] Gọi flow.nextStep()");
    flow.nextStep();
    console.log("[useUserBooking] Sau khi gọi flow.nextStep(), step hiện tại:", flow.step);
  };

  // Add product to cart
  const addProductToCart = (product: any) => {
    cart.addProductToCart(product);
  };

  // Handle payment
  const handlePayment = async (paymentMethod: string) => {
    // Log cart trước khi thanh toán
    console.log("[Booking] cart trước khi thanh toán:", cart.cart);
    await payment.processPayment(
      cart.cart,
      schedules.selectedSchedule!,
      () => {
        // Success callback
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
        }
        alert("Booking successful! Ticket has been created.");
        resetBooking();
      },
      (error) => {
        // Error callback
        alert(error);
      },
      paymentMethod
    );
  };

  // Reset entire booking flow
  const resetBooking = () => {
    if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
      socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
      seats.updateHeldSeats(seats.heldSeats, "remove");
    }
    movies.setSelectedMovie(null);
    schedules.setSelectedSchedule(null);
    seats.setSelectedSeats([]);
    cart.clearCart();
    flow.resetFlow();
  };

  // Navigation handlers
  const handleBack = (targetStep: any) => {
    const currentIndex = ["movie", "seats", "products", "payment"].indexOf(flow.step);
    const targetIndex = ["movie", "seats", "products", "payment"].indexOf(targetStep);
    // If going back to movie selection, release all held seats
    if (targetStep === "movie" && schedules.selectedSchedule && seats.heldSeats.length > 0) {
      socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
      seats.updateHeldSeats(seats.heldSeats, "remove");
      seats.setSelectedSeats([]);
    }
    if (targetIndex >= 0 && targetIndex < currentIndex) {
      flow.setStep(targetStep);
    }
  };

  const handleMovieNext = () => flow.setStep("seats");
  const handleSeatNext = () => flow.setStep("products");
  const handleFoodNext = () => flow.setStep("payment");

  const handleSeatBack = () => {
    // Only release seats if going back to movie selection
    handleBack("movie");
  };

  const handleFoodBack = () => {
    // When going back to seat selection, restore seats from cart to selectedSeats
    const ticketsInCart = cart.cart.filter((item) => item.type === "ticket");
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1),
      column: ticket.name.split("-")[0].slice(-1),
      audience_type: (ticket.audience_type === 'child' ? 'child' : 'adult') as 'adult' | 'child',
      price: ticket.price,
      seat_type_id: ticket.seat_type_id ?? 1,
      seat_type: ticket.seat_type ?? undefined,
    }));
    seats.setSelectedSeats(restoredSeats);
    handleBack("seats");
  };

  const handlePaymentBack = () => {
    seats.setSelectedSeats([]);
    handleBack("products");
  };

  return {
    // Movies
    movies: movies.movies,
    selectedMovie: movies.selectedMovie,
    setSelectedMovie: movies.setSelectedMovie,
    
    // Schedules
    schedules: schedules.schedules,
    schedulesTimeout: schedules.schedules || [],
    selectedDate: schedules.selectedDate,
    availableDates: schedules.availableDates,
    handleDateSelection: schedules.handleDateSelection,
    selectedSchedule: schedules.selectedSchedule,
    setSelectedSchedule: schedules.setSelectedSchedule,
    
    // Seats
    seats: seats.seats,
    seatTypes: seats.seatTypes,
    selectedSeats: seats.selectedSeats,
    setSelectedSeats: seats.setSelectedSeats,
    heldSeats: seats.heldSeats,
    handleSeatClick,
    handleSeatTypeChange: seats.handleSeatTypeChange,
    
    // Products
    products: products.products,
    
    // Cart
    cart: cart.cart,
    setCart: cart.setCart,
    addToCart,
    addProductToCart,
    updateCartQuantity: cart.updateCartQuantity,
    getTotalPrice: cart.getTotalPrice,
    
    // Flow
    step: flow.step,
    setStep: flow.setStep,
    loading: false,
    
    // Socket
    socketConnected: socket.socketConnected,
    
    // Orphan warning
    orphanWarning: flow.orphanWarning,
    closeOrphanWarning: flow.closeOrphanWarning,
    
    // Payment
    handlePayment,
    
    // Reset
    resetBooking,
    
    // Navigation
    handleBack,
    handleMovieNext,
    handleSeatNext,
    handleFoodNext,
    handleSeatBack,
    handleFoodBack,
    handlePaymentBack,
  };
} 
