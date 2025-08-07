import { useEffect, useState } from "react";
import { useMovies } from "./use-movies";
import { useSchedules } from "./use-schedules";
import { useSeats } from "./use-seats";
import { useProducts } from "./use-products";
import { useCart } from "./use-cart";
import { useSocket } from "./use-socket";
import { useUserBookingFlow } from "./use-user-booking-flow";
import { usePayment } from "./use-payment";
import { useUserId } from "@/hooks/use-user-id";
import {
  EmployeeBookingSeat,
  EmployeeBookingMovie,
  EmployeeBookingProduct,
  EMPLOYEE_BOOKING_STEPS,
} from "@/constants/employee-booking";
import { Promotion } from "@/api/types";
import { USER_BOOKING_STEPS } from "@/constants/user-booking";
import toast from "react-hot-toast";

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
  const flow = useUserBookingFlow();
  const payment = usePayment();
  const userId = useUserId();

  // Promotion state
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(
    null
  );

  // Payment state
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<string>("2"); // Default to MoMo (first online payment)
  const [customerId, setCustomerId] = useState<string>("");

  // Setup socket listeners for real-time seat updates
  useEffect(() => {
    console.log("=== Setting up socket listeners ===");
    console.log("Schedule:", schedules.selectedSchedule?.id);
    console.log("Socket connected:", socket.socketConnected);

    const cleanup = socket.setupSeatListeners(
      // Seat hold update
      (data: { seatIds: string[]; schedule_id: number; status: number }) => {
        console.log("=== Socket seat hold update ===");
        console.log("Seat IDs:", data.seatIds);
        console.log("Schedule ID:", data.schedule_id);
        console.log("Current schedule:", schedules.selectedSchedule?.id);
        console.log("Current userHeldSeats:", seats.userHeldSeats);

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
        const seatsToAdd = data.seatIds.filter(
          (seatId) => !seats.userHeldSeats.includes(seatId)
        );
        if (seatsToAdd.length > 0) {
          console.log("Adding seats to user held seats:", seatsToAdd);
          seats.updateUserHeldSeats(seatsToAdd, "add");
        }
      },
      // Seat cancel hold update
      (data: { seatIds: string[]; schedule_id: number; status: number }) => {
        console.log("=== Socket seat cancel hold update ===");
        console.log("Seat IDs:", data.seatIds);
        console.log("Schedule ID:", data.schedule_id);
        console.log("Current schedule:", schedules.selectedSchedule?.id);
        console.log("Current userHeldSeats:", seats.userHeldSeats);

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
        console.log("=== Socket seat booked update ===");
        console.log("Seat IDs:", data.seatIds);
        seats.updateSeatStatus(data.seatIds, "occupied");
        seats.updateHeldSeats(data.seatIds, "remove");
        seats.updateUserHeldSeats(data.seatIds, "remove");
      },
      // Optional callbacks
      undefined, // onSeatCancelBookUpdate
      undefined, // onSeatCancelBookUpdateCron
      (data: { room: string }) => {
        console.log("=== Joined room successfully ===");
        console.log("Room:", data.room);
        console.log("Current schedule:", schedules.selectedSchedule?.id);
      },
      (data: { msg: string }) => {
        // Ẩn lỗi socket khỏi user
        console.log("=== Socket error (hidden from user) ===");
        console.log("Error message:", data.msg);

        // Nếu lỗi là 'No held seats found for this schedule' thì refetch seat map
        if (
          data.msg &&
          data.msg.includes("No held seats found for this schedule")
        ) {
          if (schedules.selectedSchedule && seats.fetchSeats) {
            seats.fetchSeats(schedules.selectedSchedule.id);
          }
        }
      },
      (data: { msg: string }) => {
        // Ẩn lỗi socket khỏi user
        console.log("=== Socket error message (hidden from user) ===");
        console.log("Error message:", data.msg);

        // Nếu lỗi là 'No held seats found for this schedule' thì refetch seat map
        if (
          data.msg &&
          data.msg.includes("No held seats found for this schedule")
        ) {
          console.log('=== Refetching seats due to "No held seats" error ===');
          if (schedules.selectedSchedule && seats.fetchSeats) {
            console.log(
              "Refetching seats for schedule:",
              schedules.selectedSchedule.id
            );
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
      console.log("=== Auto-joining schedule room ===");
      console.log("Schedule ID:", schedules.selectedSchedule.id);
      console.log("Socket connected:", socket.socketConnected);

      // Đảm bảo socket connected trước khi join
      if (socket.socketConnected) {
        const joinResult = socket.joinSchedule(schedules.selectedSchedule.id);
        console.log("Join result:", joinResult);
      } else {
        console.log("Socket not connected, will join when connected");
        // Retry join when socket connects
        const checkConnection = setInterval(() => {
          if (socket.socketConnected && schedules.selectedSchedule) {
            console.log("Socket now connected, joining room");
            const joinResult = socket.joinSchedule(
              schedules.selectedSchedule.id
            );
            console.log("Join result:", joinResult);
            clearInterval(checkConnection);
          }
        }, 500);

        // Clear interval after 10 seconds
        setTimeout(() => {
          clearInterval(checkConnection);
          console.log("Join timeout reached");
        }, 10000);
      }
    }
  }, [schedules.selectedSchedule, socket.socketConnected]);

  // Auto-join room when entering seat selection step
  useEffect(() => {
    if (flow.step === "seats" && schedules.selectedSchedule) {
      console.log("=== Auto-joining room for seat selection ===");
      console.log("Step:", flow.step);
      console.log("Schedule ID:", schedules.selectedSchedule.id);
      console.log("Socket connected:", socket.socketConnected);

      // Luôn thử join room, ngay cả khi socket chưa connected
      const joinResult = socket.joinSchedule(schedules.selectedSchedule.id);
      console.log("Join result:", joinResult);

      // Nếu socket chưa connected, retry sau khi connected
      if (!socket.socketConnected) {
        console.log("Socket not connected, will retry join when connected");
        const retryInterval = setInterval(() => {
          if (socket.socketConnected && schedules.selectedSchedule) {
            console.log("Retrying join room after socket connected");
            const retryResult = socket.joinSchedule(
              schedules.selectedSchedule.id
            );
            console.log("Retry join result:", retryResult);
            clearInterval(retryInterval);
          }
        }, 1000);

        // Clear interval after 10 seconds to avoid infinite retry
        setTimeout(() => {
          clearInterval(retryInterval);
          console.log("Join retry timeout reached");
        }, 10000);
      }
    }
  }, [flow.step, schedules.selectedSchedule, socket.socketConnected]);

  // Seat selection logic with orphan checking
  const handleSeatClick = async (seat: EmployeeBookingSeat) => {
    console.log("=== handleSeatClick START ===");
    console.log("Seat:", seat.id, "Status:", seat.status);
    console.log(
      "Current selectedSeats:",
      seats.selectedSeats.map((s) => s.id)
    );
    console.log("Current userHeldSeats:", seats.userHeldSeats);
    console.log("Current heldSeats:", seats.heldSeats);
    console.log("Socket connected:", socket.socketConnected);
    console.log("Selected schedule:", schedules.selectedSchedule?.id);

    // Đảm bảo user đã join room trước khi thực hiện seat actions
    if (schedules.selectedSchedule && !socket.socketConnected) {
      console.log("Socket not connected, attempting to connect and join room");
      socket.joinSchedule(schedules.selectedSchedule.id);

      // Wait a bit for connection
      setTimeout(() => {
        if (socket.socketConnected) {
          console.log("Socket connected, retrying seat action");
          handleSeatClick(seat);
        } else {
          console.log("Socket still not connected after timeout");
          // Ẩn alert lỗi khỏi user
        }
      }, 1000);
      return;
    }

    // Kiểm tra ghế đã bán - không cho phép chọn
    if (seat.status === "occupied") {
      console.log("Cannot select occupied seat:", seat.id);
      return;
    }

    const isSelected = seats.selectedSeats.find((s) => s.id === seat.id);
    const isHeldByUser = seats.userHeldSeats.includes(seat.id);
    const isHeldByOther = seats.heldSeats.includes(seat.id) && !isHeldByUser;

    // Kiểm tra ghế pending orders - áp dụng logic giống admin
    const isPendingOrder = seat.status === "reserved";
    const canInteractWithPending = isPendingOrder && isHeldByUser;

    console.log("=== PENDING ORDER CHECK ===");
    console.log("Seat status:", seat.status);
    console.log("Is pending order:", isPendingOrder);
    console.log("Is held by user:", isHeldByUser);
    console.log("Can interact with pending:", canInteractWithPending);

    // Ngăn chặn tương tác với ghế pending của người khác
    if (isPendingOrder && !isHeldByUser) {
      console.log("Cannot select seat with pending order held by others:", seat.id);
      toast.error("Ghế này đang có đơn hàng chờ xử lý và không thể chọn.");
      return;
    }

    // Ngăn chặn tương tác với ghế người khác đang giữ
    if (isHeldByOther) {
      console.log("Cannot select seat held by others:", seat.id);
      toast.error("Ghế này đang được người khác giữ và không thể chọn.");
      return;
    }

    if (isSelected) {
      // Deselect seat
      console.log("=== DESELECTING SEAT ===");
      console.log("Deselecting seat:", seat.id);

      // 1. Xóa khỏi selectedSeats
      const newSelectedSeats = seats.selectedSeats.filter(
        (s) => s.id !== seat.id
      );
      seats.setSelectedSeats(newSelectedSeats);

      // 2. Xóa khỏi cart
      cart.removeFromCart(seat.id);

      // 3. Cập nhật userHeldSeats ngay lập tức
      seats.updateUserHeldSeats([seat.id], "remove");

      // 4. Release seat via socket
      if (schedules.selectedSchedule) {
        console.log("Releasing seat via socket:", seat.id);

        // Đảm bảo user đã join room trước khi release seats
        if (!socket.socketConnected) {
          console.log("Socket not connected, attempting to connect...");
          socket.joinSchedule(schedules.selectedSchedule.id);

          // Retry release after join
          setTimeout(() => {
            if (socket.socketConnected) {
              socket.releaseSeats(schedules.selectedSchedule!.id, [seat.id]);
            }
          }, 500);
        } else {
          // Release seat immediately
          socket.releaseSeats(schedules.selectedSchedule.id, [seat.id]);
        }
      }

      console.log("=== DESELECTION COMPLETE ===");
      console.log(
        "New selectedSeats:",
        newSelectedSeats.map((s) => s.id)
      );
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
      console.log("=== SELECTING SEAT ===");
      console.log("Selecting seat:", seat.id);

      // 1. Tạo seat object mới
      const newSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult" as const,
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };

      // 2. Thêm vào selectedSeats
      const newSelectedSeats = [...seats.selectedSeats, newSeat];
      seats.setSelectedSeats(newSelectedSeats);

      // 3. Cập nhật userHeldSeats ngay lập tức
      seats.updateUserHeldSeats([seat.id], "add");

      // 4. Hold seat via socket
      if (schedules.selectedSchedule) {
        console.log("Holding seat via socket:", seat.id);

        // Đảm bảo user đã join room trước khi hold seats
        if (!socket.socketConnected) {
          console.log("Socket not connected, attempting to connect...");
          socket.joinSchedule(schedules.selectedSchedule.id);

          // Retry hold after join
          setTimeout(() => {
            if (socket.socketConnected) {
              socket.holdSeats(schedules.selectedSchedule!.id, [seat.id]);
            }
          }, 500);
        } else {
          // Hold seat immediately
          socket.holdSeats(schedules.selectedSchedule.id, [seat.id]);
        }
      }

      console.log("=== SELECTION COMPLETE ===");
      console.log(
        "New selectedSeats:",
        newSelectedSeats.map((s) => s.id)
      );
    }

    console.log("=== handleSeatClick END ===");
  };

  // Add seats to cart and proceed to next step
  const addToCart = () => {
    if (!schedules.selectedSchedule || seats.selectedSeats.length === 0) {
      toast.error("Vui lòng chọn ghế trước");
      return;
    }

    // Build payload of all seats user wants to hold (logic giống admin)
    const selectedSeatIds = seats.selectedSeats.map((seat) => seat.id);
    const previouslyHeldSeats = seats.userHeldSeats;

    console.log("=== SEAT PAYLOAD CREATION (USER) ===");
    console.log("Previously held seats:", previouslyHeldSeats);
    console.log("Current selected seats:", selectedSeatIds);

    // Release ALL previously held seats first (logic giống admin)
    if (previouslyHeldSeats.length > 0) {
      console.log("Releasing ALL previously held seats:", previouslyHeldSeats);
      socket.releaseSeats(schedules.selectedSchedule.id, previouslyHeldSeats);
      seats.updateUserHeldSeats(previouslyHeldSeats, "remove");
    }

    // Hold ALL current selected seats as new payload (logic giống admin)
    console.log(
      "Holding ALL current selected seats as new payload:",
      selectedSeatIds
    );
    socket.holdSeats(schedules.selectedSchedule.id, selectedSeatIds);
    seats.updateUserHeldSeats(selectedSeatIds, "add");

    // Console log for Redis key check
    if (userId && schedules.selectedSchedule) {
      const redisKey = `seat-hold-${schedules.selectedSchedule.id}-${userId}`;
      console.log(
        "[DEBUG] Redis seat hold key:",
        redisKey,
        "Final payload:",
        selectedSeatIds
      );
    }

    // Add to cart and proceed
    cart.addTicketsToCart(seats.selectedSeats, seats.seatTypes);
    seats.setSelectedSeats([]);
    flow.nextStep();
  };

  // Add product to cart
  const addProductToCart = (product: any) => {
    cart.addProductToCart(product);
  };

  // Remove product from cart
  const removeProductFromCart = (productId: string) => {
    cart.removeFromCart(productId);
  };

  // Update product quantity in cart
  const updateProductQuantity = (productId: string, quantity: number) => {
    cart.updateCartQuantity(productId, quantity);
  };

  // Handle payment
  const handlePayment = async (
    customerId: string | null,
    paymentMethodId: string,
    selectedPromotion: Promotion | null
  ) => {
    try {
      await payment.processPayment(
        cart.cart,
        schedules.selectedSchedule!,
        customerId,
        paymentMethodId,
        selectedPromotion,
        (orderData) => {
          // Success callback with order data
          console.log("Payment successful:", orderData);

          // Release held seats
          if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
            socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
            seats.updateHeldSeats(seats.heldSeats, "remove");
          }

          // Save ticket info to localStorage for success page
          const ticketInfo = {
            ticketId: orderData?.id || `ORDER_${Date.now()}`,
            movieName: movies.selectedMovie?.name || "Unknown Movie",
            showTime:
              schedules.selectedSchedule?.start_movie_time || "Unknown Time",
            theater: `Room ${
              schedules.selectedSchedule?.cinemaRoom?.id || "Unknown"
            }`,
            seats: cart.cart
              .filter((item) => item.type === "ticket")
              .map((item) => item.name),
            price: cart.getTotalPrice(selectedPromotion),
            promotion: selectedPromotion?.title || null,
            discount: selectedPromotion
              ? cart.getDiscountAmount(selectedPromotion)
              : 0,
          };
          localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));

          // Redirect to result page with success status
          const totalPrice = cart.getTotalPrice(selectedPromotion);
          const paymentMethod = paymentMethodId === "1" ? "Cash" : "Online";
          const transactionId = orderData?.id || `TXN_${Date.now()}`;

          window.location.href = `/booking/result?status=success&orderId=${
            orderData?.id || Date.now()
          }&total=${totalPrice}&paymentMethod=${paymentMethod}&transactionId=${transactionId}`;
        },
        (error: string) => {
          console.error("Payment failed:", error);
          // Redirect to result page with failure status
          const encodedError = encodeURIComponent(error);
          window.location.href = `/booking/result?status=failure&message=${encodedError}`;
        }
      );
    } catch (error) {
      console.error("Payment processing error:", error);
      // Fallback error handling
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      const encodedError = encodeURIComponent(errorMessage);
      window.location.href = `/booking/result?status=failure&message=${encodedError}`;
    }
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
    const currentIndex = USER_BOOKING_STEPS.indexOf(flow.step);
    const targetIndex = USER_BOOKING_STEPS.indexOf(targetStep);

    if (targetIndex >= 0 && targetIndex < currentIndex) {
      flow.goToStep(targetStep);
    }
  };

  const handleMovieNext = () => flow.goToStep("seats");
  const handleSeatNext = () => flow.goToStep("products");
  const handleProductNext = () => flow.goToStep("promotion");
  const handlePromotionNext = () => flow.goToStep("payment");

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
    handleBack("promotion");
  };

  const handlePromotionBack = () => {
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
    userHeldSeats: seats.userHeldSeats,
    socketConnected: socket.socketConnected,
    orphanWarning: flow.orphanWarning,
    closeOrphanWarning: flow.closeOrphanWarning,
    loading: movies.loading || schedules.loading || seats.loading,
    step: flow.step,
    setStep: flow.setStep,

    // Payment State
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    customerId,
    setCustomerId,

    // Actions
    handleSeatClick,
    handleSeatTypeChange: seats.handleSeatTypeChange,
    addToCart,
    addProductToCart,
    removeProductFromCart,
    updateProductQuantity,
    updateCartQuantity: cart.updateCartQuantity,
    getTotalPrice: () => cart.getTotalPrice(selectedPromotion),
    getSubtotal: cart.getSubtotal,
    getDiscountAmount: () => cart.getDiscountAmount(selectedPromotion),
    handlePayment,
    resetBooking,

    // Navigation
    handleMovieNext,
    handleSeatNext,
    handleProductNext,
    handlePromotionNext,
    handleSeatBack,
    handleProductBack,
    handlePromotionBack,
    handlePaymentBack,

    // Promotion
    selectedPromotion,
    setSelectedPromotion,
  };
}
