import { useEffect, useState } from "react";
import { useMovies } from "./use-movies";
import { useSchedules } from "./use-schedules";
import { useSeats } from "./use-seats";
import { useProducts } from "./use-products";
import { useCart } from "./use-cart";
import { useSocket } from "./use-socket";
import { useBookingFlow } from "./use-booking-flow";
import { usePayment } from "./use-payment";
import { useUserId } from "@/hooks/use-user-id";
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
  const movies = useMovies(initialMovies, { disableFetch: true });
  const schedules = useSchedules(movies.selectedMovie?.id || null);
  const seats = useSeats(schedules.selectedSchedule?.id || null);
  const products = useProducts(initialProducts);
  const cart = useCart();
  const socket = useSocket();
  const flow = useBookingFlow();
  const payment = usePayment();
  const userId = useUserId();

  // Track seats that this user has held (to distinguish from other users)
  const [locallyHeldSeats, setLocallyHeldSeats] = useState<Set<string>>(
    new Set()
  );

  // Setup socket listeners for real-time seat updates
  useEffect(() => {
    const cleanup = socket.setupSeatListeners(
      // Seat hold update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "reserved");
        seats.updateHeldSeats(data.seatIds, "add");

        // Check which seats are held by current user vs others
        data.seatIds.forEach((seatId) => {
          if (locallyHeldSeats.has(seatId)) {
            // This seat was held by current user
            seats.updateUserHeldSeats([seatId], "add");
          }
        });
      },
      // Seat cancel hold update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");

        // Remove from locally held seats
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          data.seatIds.forEach((seatId) => newSet.delete(seatId));
          return newSet;
        });
      },
      // Seat booked update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "occupied");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");

        // Remove from locally held seats
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          data.seatIds.forEach((seatId) => newSet.delete(seatId));
          return newSet;
        });
      },
      // Seat cancel book update
      (data) => {
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");

        // Remove from locally held seats
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          data.seatIds.forEach((seatId) => newSet.delete(seatId));
          return newSet;
        });
      },
      // Seat cancel book update from cron (order expiration)
      (data) => {
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");

        // Remove from locally held seats
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          data.seatIds.forEach((seatId) => newSet.delete(seatId));
          return newSet;
        });
      },
      // Joined room
      (data) => {
        console.log("Joined room:", data.room);
      },
      // Error
      (data) => {
        console.error("Socket error:", data.msg);
      },
      // Error message
      (data) => {
        console.error("Socket error message:", data.msg);
      }
    );

    return cleanup;
  }, [locallyHeldSeats]);

  // Join schedule room when schedule changes
  useEffect(() => {
    if (schedules.selectedSchedule && socket.socketConnected) {
      socket.joinSchedule(schedules.selectedSchedule.id);
    }
  }, [schedules.selectedSchedule, socket.socketConnected]);

  // Seat selection logic with orphan checking
  const handleSeatClick = async (seat: EmployeeBookingSeat) => {
    if (seat.status === "occupied") return;

    const isSelected = seats.selectedSeats.find((s) => s.id === seat.id);
    const isHeldByUser = seats.isSeatOwnedByUser(seat.id);
    const isHeldByOther = seats.isSeatHeldByOther(seat.id);

    // Note: Removed check for "reserved" status - these seats are now interactable
    // Only prevent interaction with seats held by other users via Redis
    if (isHeldByOther && seat.status !== "reserved") {
      alert(
        "This seat is currently held by another user and cannot be selected."
      );
      return;
    }

    if (isSelected) {
      // Deselect seat
      seats.setSelectedSeats(
        seats.selectedSeats.filter((s) => s.id !== seat.id)
      );
      cart.removeFromCart(seat.id);

      // If this seat was held by user, release it
      if (isHeldByUser && schedules.selectedSchedule) {
        socket.releaseSeats(
          schedules.selectedSchedule.id,
          [seat.id],
          userId || undefined
        );
        seats.updateUserHeldSeats([seat.id], "remove");
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          newSet.delete(seat.id);
          return newSet;
        });
      }
    } else if (isHeldByUser) {
      // Handle seat held by current user - allow selection/deselection
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      // Check if this seat is already in the cart (from previous selection)
      const isInCart = cart.cart.some((item) => item.id === seat.id);

      if (isInCart) {
        // Remove from cart and deselect
        cart.removeFromCart(seat.id);
        seats.setSelectedSeats(
          seats.selectedSeats.filter((s) => s.id !== seat.id)
        );

        // Release the seat hold
        if (schedules.selectedSchedule) {
          socket.releaseSeats(schedules.selectedSchedule.id, [seat.id]);
          seats.updateUserHeldSeats([seat.id], "remove");
          setLocallyHeldSeats((prev: Set<string>) => {
            const newSet = new Set(prev);
            newSet.delete(seat.id);
            return newSet;
          });
        }
      } else {
        // Add to selection (this handles the case when coming back from product selection)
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
    } else {
      // Available seat - check orphan seat rule and select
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
    socket.holdSeats(
      schedules.selectedSchedule.id,
      selectedSeatIds,
      userId || undefined
    );

    // Console log for Redis key check
    if (userId && schedules.selectedSchedule) {
      const redisKey = `seat-hold-${schedules.selectedSchedule.id}-${userId}`;
      console.log(
        "[DEBUG] Redis seat hold key:",
        redisKey,
        "Seats:",
        selectedSeatIds
      );
    }

    // Track these seats as held by the current user (both globally and locally)
    seats.updateUserHeldSeats(selectedSeatIds, "add");
    setLocallyHeldSeats((prev: Set<string>) => {
      const newSet = new Set(prev);
      selectedSeatIds.forEach((seatId) => newSet.add(seatId));
      return newSet;
    });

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
          socket.releaseSeats(
            schedules.selectedSchedule.id,
            seats.heldSeats,
            userId || undefined
          );
          seats.updateHeldSeats(seats.heldSeats, "remove");
          seats.updateUserHeldSeats(seats.heldSeats, "remove");
          setLocallyHeldSeats(new Set()); // Clear locally held seats after booking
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
    if (schedules.selectedSchedule && seats.userHeldSeats.length > 0) {
      socket.releaseSeats(
        schedules.selectedSchedule.id,
        seats.userHeldSeats,
        userId || undefined
      );
      seats.updateUserHeldSeats(seats.userHeldSeats, "remove");
    }

    // Clear locally held seats
    setLocallyHeldSeats(new Set());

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
    // When going back to seat selection, restore seats from cart to selectedSeats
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
    userHeldSeats: seats.userHeldSeats,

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
