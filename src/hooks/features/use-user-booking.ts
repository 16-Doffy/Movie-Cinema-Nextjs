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

      // Luôn hiển thị cảnh báo khi có ghế lẻ, không phụ thuộc vào occupancy rate
      if (orphanCheck.hasOrphan) {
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

      // Cho phép chọn ghế bình thường nếu không tạo ra ghế lẻ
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
      (orderResponse: any) => {
        console.log("orderResponse", orderResponse);
        // Success callback
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
        }

        // Save ticket info to localStorage for success page
        const ticketInfo = {
          ticketId: orderResponse.id.toString(),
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
        window.location.href = `/booking/success?orderId=${orderResponse.id}&total=${cart.getTotalPrice()}&paymentMethod=${orderResponse.transaction?.PaymentMethod?.method_name || ''}`;
      },
      (error: string) => {
        // Redirect to failure page
        window.location.href = "/booking/failure";
      }
    );
  };

  // Reset all booking state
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
