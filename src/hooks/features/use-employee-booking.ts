import { useEffect } from "react";
import { useMovies } from "./use-movies";
import { useSchedules } from "./use-schedules";
import { useSeats } from "./use-seats";
import { useProducts } from "./use-products";
import { useCart } from "./use-cart";
import { useSocket } from "./use-socket";
import { useBookingFlow } from "./use-booking-flow";
import { usePayment } from "./use-payment";
import {
  EmployeeBookingSeat,
  EmployeeBookingMovie,
  EmployeeBookingProduct,
} from "@/constants/employee-booking";

/**
 * Main hook that orchestrates the employee booking flow
 * Following Single Responsibility Principle by composing smaller focused hooks
 */
export function useEmployeeBooking(
  initialMovies: EmployeeBookingMovie[] = [],
  initialProducts: EmployeeBookingProduct[] = []
) {
  // Individual domain hooks
  const movies = useMovies(initialMovies);
  const schedules = useSchedules(movies.selectedMovie?.id || null);
  const seats = useSeats(schedules.selectedSchedule?.id || null);
  const products = useProducts(initialProducts);
  const cart = useCart();
  const socket = useSocket();
  const flow = useBookingFlow();
  const payment = usePayment();

  // Setup socket listeners for real-time seat updates
  useEffect(() => {
    const cleanup = socket.setupSeatListeners(
      // Seat hold update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "reserved");
        seats.updateHeldSeats(data.seatIds, "add");
      },
      // Seat cancel hold update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");
      },
      // Seat booked update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "occupied");
        seats.updateHeldSeats(data.seatIds, "remove");
      },
      // Joined room
      (data) => {
        console.log("Joined room:", data.room);
      },
      // Error
      (data) => {
        console.error("Socket error:", data.msg);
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
  const handleSeatClick = async (seat: EmployeeBookingSeat) => {
    if (seat.status === "occupied") return;

    const isSelected = seats.selectedSeats.find((s) => s.id === seat.id);
    const isHeld =
      seat.status === "reserved" || seats.heldSeats.includes(seat.id);

    if (isSelected) {
      // Deselect seat
      seats.setSelectedSeats(
        seats.selectedSeats.filter((s) => s.id !== seat.id)
      );
      cart.removeFromCart(seat.id);

      if (schedules.selectedSchedule) {
        socket.releaseSeats(schedules.selectedSchedule.id, [seat.id]);
      }
    } else if (isHeld) {
      // Handle held seat - allow selection
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      const newSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult" as const,
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };
      seats.setSelectedSeats([...seats.selectedSeats, newSeat]);
    } else {
      // Check orphan seat rule
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      const orphanCheck = seats.checkOrphanSeatRule(seat);

      if (orphanCheck.hasOrphan && !orphanCheck.isNearSoldOut) {
        flow.showOrphanWarning({
          seatId: `${seat.row}${seat.column}`,
          orphanSeat: orphanCheck.orphanSeat || "",
          alternatives: orphanCheck.alternatives,
          isNearSoldOut: orphanCheck.isNearSoldOut,
          onConfirm: () => {
            const newSeat = {
              id: seat.id,
              row: seat.row,
              column: seat.column,
              audience_type: "adult" as const,
              price: parseInt(seat.seat_type!.seat_type_price, 10),
              seat_type_id: seat.seat_type!.id,
            };
            seats.setSelectedSeats([...seats.selectedSeats, newSeat]);
            flow.closeOrphanWarning();
          },
        });
        return;
      }

      const newSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult" as const,
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };
      seats.setSelectedSeats([...seats.selectedSeats, newSeat]);
    }
  };

  // Add seats to cart and proceed to next step
  const addToCart = () => {
    if (!schedules.selectedSchedule || seats.selectedSeats.length === 0) {
      alert("Please select seats first");
      return;
    }

    // Hold seats via Socket.IO
    const selectedSeatIds = seats.selectedSeats.map((seat) => seat.id);
    socket.holdSeats(schedules.selectedSchedule.id, selectedSeatIds);

    cart.addTicketsToCart(seats.selectedSeats, seats.seatTypes);
    seats.setSelectedSeats([]);
    flow.nextStep();
  };

  // Add product to cart
  const addProductToCart = (product: any) => {
    cart.addProductToCart(product);
  };

  // Handle payment
  const handlePayment = async (
    customerId: string | null,
    paymentMethodId: string
  ) => {
    await payment.processPayment(
      cart.cart,
      schedules.selectedSchedule!,
      customerId,
      paymentMethodId,
      () => {
        // Success callback
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
        }

        const paymentMethodName = paymentMethodId === "1" ? "Cash" : "Online";
        const message = customerId
          ? `Booking successful! ${paymentMethodName} payment completed and member score awarded.`
          : `Booking successful! ${paymentMethodName} payment completed.`;

        alert(message);
        resetBooking();
      },
      (error) => {
        // Error callback
        alert(error);
      }
    );
  };

  // Reset entire booking flow
  const resetBooking = () => {
    if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
      socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
    }

    movies.resetMovie();
    schedules.resetSchedule();
    seats.resetSeats();
    cart.clearCart();
    flow.resetFlow();
  };

  // Navigation handlers with state restoration
  const handleBack = (targetStep: any) => {
    if (targetStep === "seats") {
      // Restore seats from cart when going back to seat selection
      const ticketsInCart = cart.getTicketItems();
      const restoredSeats = ticketsInCart.map((ticket) => ({
        id: ticket.id as string,
        row: ticket.name.split("-")[0].slice(0, -1),
        column: ticket.name.split("-")[0].slice(-1),
        audience_type: ticket.audience_type || "adult",
        price: ticket.price,
        seat_type_id: 1,
      }));
      seats.setSelectedSeats(restoredSeats);
    } else {
      seats.setSelectedSeats([]);
    }
    flow.goToStep(targetStep);
  };

  // Step-specific handlers
  const handleMovieNext = () => flow.goToStep("seats");
  const handleSeatNext = () => flow.goToStep("products");
  const handleProductNext = () => flow.goToStep("payment");

  const handleSeatBack = () => {
    seats.setSelectedSeats([]);
    flow.goToStep("movie");
  };

  const handleProductBack = () => {
    const ticketsInCart = cart.getTicketItems();
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1),
      column: ticket.name.split("-")[0].slice(-1),
      audience_type: ticket.audience_type || "adult",
      price: ticket.price,
      seat_type_id: 1,
    }));
    seats.setSelectedSeats(restoredSeats);
    flow.goToStep("seats");
  };

  const handlePaymentBack = () => {
    seats.setSelectedSeats([]);
    flow.goToStep("products");
  };

  return {
    // Movie data
    movies: movies.movies,
    selectedMovie: movies.selectedMovie,
    setSelectedMovie: movies.setSelectedMovie,

    // Schedule data
    schedules: schedules.schedules,
    selectedSchedule: schedules.selectedSchedule,
    setSelectedSchedule: schedules.setSelectedSchedule,
    schedulesTimeout: schedules.timeout,
    selectedDate: schedules.selectedDate,
    availableDates: schedules.availableDates,
    handleDateSelection: schedules.handleDateSelection,

    // Seat data
    seats: seats.seats,
    seatTypes: seats.seatTypes,
    selectedSeats: seats.selectedSeats,
    setSelectedSeats: seats.setSelectedSeats,
    heldSeats: seats.heldSeats,

    // Product data
    products: products.products,

    // Cart data
    cart: cart.cart,
    setCart: cart.setCart,

    // Flow state
    step: flow.step,
    setStep: flow.setStep,
    orphanWarning: flow.orphanWarning,
    closeOrphanWarning: flow.closeOrphanWarning,

    // Socket state
    socketConnected: socket.socketConnected,

    // Loading states
    loading: payment.loading,

    // Actions
    handleSeatClick,
    handleSeatTypeChange: seats.handleSeatTypeChange,
    addToCart,
    addProductToCart,
    updateCartQuantity: cart.updateCartQuantity,
    getTotalPrice: cart.getTotalPrice,
    handlePayment,
    resetBooking,

    // Navigation
    handleBack,
    handleMovieNext,
    handleSeatNext,
    handleProductNext,
    handleSeatBack,
    handleProductBack,
    handlePaymentBack,
  };
}
