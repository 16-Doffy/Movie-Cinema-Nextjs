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
  EMPLOYEE_BOOKING_STEPS,
} from "@/constants/employee-booking";

/**
 * Main hook that orchestrates the user booking flow
 * Following Single Responsibility Principle by composing smaller focused hooks
 */
export function useUserBooking(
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
      (data: { seatIds: string[]; schedule_id: number; status: number }) => {
        console.log("Socket seat hold update:", {
          seatIds: data.seatIds,
          currentUserHeldSeats: seats.userHeldSeats,
        });

        // Check if this event is for the current schedule
        if (data.schedule_id !== schedules.selectedSchedule?.id) {
          console.log(
            "Ignoring seat hold update for different schedule:",
            data.schedule_id
          );
          return;
        }

        // Update seat status to reserved
        seats.updateSeatStatus(data.seatIds, "reserved");
        seats.updateHeldSeats(data.seatIds, "add");

        // Add seats to userHeldSeats if they are not already held
        const seatsToAdd = data.seatIds.filter(seatId => 
          !seats.userHeldSeats.includes(seatId)
        );
        if (seatsToAdd.length > 0) {
          console.log("Adding seats to user held seats:", seatsToAdd);
          seats.updateUserHeldSeats(seatsToAdd, "add");
        }
      },
      // Seat cancel hold update
      (data: { seatIds: string[]; schedule_id: number; status: number }) => {
        console.log("Socket seat cancel hold update:", {
          seatIds: data.seatIds,
          currentUserHeldSeats: seats.userHeldSeats,
        });

        // Check if this event is for the current schedule
        if (data.schedule_id !== schedules.selectedSchedule?.id) {
          console.log(
            "Ignoring seat cancel hold update for different schedule:",
            data.schedule_id
          );
          return;
        }

        // Update seat status to available
        seats.updateSeatStatus(data.seatIds, "available");
        seats.updateHeldSeats(data.seatIds, "remove");

        // Remove seats from userHeldSeats if they are in the current user's held seats
        const seatsToRemoveFromUser = data.seatIds.filter((seatId) =>
          seats.userHeldSeats.includes(seatId)
        );
        console.log("Seats to remove from user:", seatsToRemoveFromUser);

        if (seatsToRemoveFromUser.length > 0) {
          seats.updateUserHeldSeats(seatsToRemoveFromUser, "remove");
        }
      },
      // Seat booked update
      (data: { seatIds: string[]; schedule_id: number; status: number }) => {
        seats.updateSeatStatus(data.seatIds, "occupied");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");
      },
      // Optional callbacks
      undefined, // onSeatCancelBookUpdate
      undefined, // onSeatCancelBookUpdateCron
      (data: { room: string }) => {
        console.log("Joined room:", data.room);
      },
      (data: { msg: string }) => {
        console.error("Socket error:", data.msg);
        alert(`Socket error: ${data.msg}`);
        // Nếu lỗi là 'No held seats found for this schedule' thì refetch seat map
        if (data.msg && data.msg.includes("No held seats found for this schedule")) {
          if (schedules.selectedSchedule && seats.fetchSeats) {
            seats.fetchSeats(schedules.selectedSchedule.id);
          }
        }
      },
      (data: { msg: string }) => {
        console.error("Socket error message:", data.msg);
        // Nếu lỗi là 'No held seats found for this schedule' thì refetch seat map
        if (data.msg && data.msg.includes("No held seats found for this schedule")) {
          if (schedules.selectedSchedule && seats.fetchSeats) {
            seats.fetchSeats(schedules.selectedSchedule.id);
          }
        }
      }
    );

    return cleanup;
  }, [schedules.selectedSchedule, seats.fetchSeats]);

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
    console.log('handleSeatClick - Seat ID:', seat.id, 'Is selected:', !!isSelected, 'Selected seats:', seats.selectedSeats.map(s => s.id));
    
    const isHeld =
      seat.status === "reserved" || seats.heldSeats.includes(seat.id);

    if (isSelected) {
      // Deselect seat
      console.log('Deselecting seat:', seat.id);
      seats.setSelectedSeats(
        seats.selectedSeats.filter((s) => s.id !== seat.id)
      );
      cart.removeFromCart(seat.id);

      // Release seat via socket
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
      // Check same row rule - người dùng chỉ được chọn ghế trong cùng một hàng
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      const sameRowCheck = seats.checkSameRowRule(seat);

      // Nếu vi phạm quy tắc cùng hàng
      if (!sameRowCheck.isValid) {
        flow.showOrphanWarning({
          seatId: `${seat.row}${seat.column}`,
          orphanSeat: `Hàng ${sameRowCheck.selectedRow}`,
          alternatives: [`Chọn ghế khác ở hàng ${sameRowCheck.selectedRow}`],
          isNearSoldOut: false,
          onConfirm: () => {
            // Xóa tất cả ghế đã chọn và chọn ghế mới
            seats.setSelectedSeats([]);
            const newSeat = {
              id: seat.id,
              row: seat.row,
              column: seat.column,
              audience_type: "adult" as const,
              price: parseInt(seat.seat_type!.seat_type_price, 10),
              seat_type_id: seat.seat_type!.id,
            };
            seats.setSelectedSeats([newSeat]);
            
            // Hold seat via socket
            if (schedules.selectedSchedule) {
              socket.holdSeats(schedules.selectedSchedule.id, [seat.id]);
            }
            
            flow.closeOrphanWarning();
          },
        });
        return;
      }

      // Cho phép chọn ghế nếu cùng hàng
      const newSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult" as const,
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };
      seats.setSelectedSeats([...seats.selectedSeats, newSeat]);
      
      // Hold seat via socket
      if (schedules.selectedSchedule) {
        socket.holdSeats(schedules.selectedSchedule.id, [seat.id]);
      }
    }
  };

  // Add seats to cart and proceed to next step
  const addToCart = () => {
    if (!schedules.selectedSchedule || seats.selectedSeats.length === 0) {
      alert("Please select seats first");
      return;
    }

    // Seats are already held when user clicks them, so no need to hold again
    // Just add to cart and proceed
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
        // Success callback - không nhận orderResponse
        console.log("Payment successful");
        // Success callback
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
        }

        // Save ticket info to localStorage for success page
        const ticketInfo = {
          ticketId: "success", // Placeholder since we don't have orderResponse
          movieName: movies.selectedMovie?.name || "Unknown Movie",
          showTime: schedules.selectedSchedule?.start_movie_time || "Unknown Time",
          theater: `Room ${schedules.selectedSchedule?.cinema_room_id || "Unknown"}`,
          seats: cart.cart
            .filter((item) => item.type === "ticket")
            .map((item) => item.name),
          price: cart.getTotalPrice(),
        };
        localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));

        // Redirect to success page
        window.location.href = `/booking/success?total=${cart.getTotalPrice()}&paymentMethod=${paymentMethodId === "1" ? "Cash" : "Online"}`;
      },
      (error: string) => {
        // Redirect to failure page
        window.location.href = "/booking/failure";
      }
    );
  };

  // Reset entire booking flow
  const resetBooking = () => {
    // Release any held seats
    if (schedules.selectedSchedule && seats.userHeldSeats.length > 0) {
      socket.releaseSeats(schedules.selectedSchedule.id, seats.userHeldSeats);
      seats.updateUserHeldSeats(seats.userHeldSeats, "remove");
    }

    movies.resetMovie();
    schedules.resetSchedule();
    seats.resetSeats();
    cart.clearCart();
    flow.resetFlow();
  };

  // Navigation handlers
  const handleBack = (targetStep: any) => {
    const currentIndex = EMPLOYEE_BOOKING_STEPS.indexOf(flow.step);
    const targetIndex = EMPLOYEE_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      flow.goToStep(targetStep);
    }
  };

  const handleMovieNext = () => flow.goToStep("seats");
  const handleSeatNext = () => flow.goToStep("products");
  const handleProductNext = () => flow.goToStep("payment");

  const handleSeatBack = () => {
    seats.setSelectedSeats([]);
    handleBack("movie");
  };

  const handleProductBack = () => {
    // When going back to seat selection, restore seats from cart to selectedSeats
    const ticketsInCart = cart.cart.filter((item) => item.type === "ticket");
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1), // Extract row from "B7 - Standard"
      column: ticket.name.split("-")[0].slice(-1), // Extract column from "B7 - Standard"
      audience_type: ticket.audience_type || "adult",
      price: ticket.price,
      seat_type_id: 1, // Default seat type, will be updated by actual seat data
    }));
    seats.setSelectedSeats(restoredSeats);
    handleBack("seats");
  };

  const handlePaymentBack = () => {
    seats.setSelectedSeats([]);
    handleBack("products");
  };

  return {
    // Data
    movies,
    schedules,
    seats,
    products,
    cart,
    socket,
    flow,
    payment,
    
    // State
    selectedMovie: movies.selectedMovie,
    setSelectedMovie: movies.setSelectedMovie,
    selectedSchedule: schedules.selectedSchedule,
    setSelectedSchedule: schedules.setSelectedSchedule,
    selectedSeats: seats.selectedSeats,
    setSelectedSeats: seats.setSelectedSeats,
    heldSeats: seats.heldSeats,
    socketConnected: socket.socketConnected,
    orphanWarning: flow.orphanWarning,
    closeOrphanWarning: flow.closeOrphanWarning,
    loading: movies.loading || schedules.loading || seats.loading,
    step: flow.step,
    setStep: flow.setStep,
    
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
    handleMovieNext,
    handleSeatNext,
    handleProductNext,
    handleSeatBack,
    handleProductBack,
    handlePaymentBack,
  };
}
