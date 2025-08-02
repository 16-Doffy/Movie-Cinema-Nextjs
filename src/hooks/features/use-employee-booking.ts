import { useState, useEffect, useCallback } from "react";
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
  EMPLOYEE_BOOKING_STEPS,
} from "@/constants/employee-booking";
import { Promotion } from "@/api/types";
import toast from "react-hot-toast";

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

  // Confirmation modal state
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);
  const [showCashSuccessModal, setShowCashSuccessModal] = useState(false);
  const [cashOrderData, setCashOrderData] = useState<any>(null);

  // Socket event listeners for real-time seat updates
  useEffect(() => {
    if (!socket.socketConnected || !schedules.selectedSchedule) return;

    let retryCount = 0;
    const maxRetries = 3;
    let isCleaningUp = false;

    const setupListeners = () => {
      return socket.setupSeatListeners(
        // Seat hold update
        (data: { seatIds: string[]; schedule_id: number; status: number }) => {
          if (isCleaningUp) return;
          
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
          if (isCleaningUp) return;
          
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

          // Remove from locally held seats
          setLocallyHeldSeats((prev: Set<string>) => {
            const newSet = new Set(prev);
            data.seatIds.forEach((seatId: string) => newSet.delete(seatId));
            return newSet;
          });
        },
        // Seat booked update
        (data: { seatIds: string[]; schedule_id: number; status: number }) => {
          if (isCleaningUp) return;
          
          seats.updateSeatStatus(data.seatIds, "occupied");
          seats.updateHeldSeats(data.seatIds, "remove");
          seats.updateUserHeldSeats(data.seatIds, "remove");

          // Remove from locally held seats
          setLocallyHeldSeats((prev: Set<string>) => {
            const newSet = new Set(prev);
            data.seatIds.forEach((seatId: string) => newSet.delete(seatId));
            return newSet;
          });
        },
        // Seat cancel book update
        (data: { seatIds: string[]; schedule_id: number; status: number }) => {
          if (isCleaningUp) return;
          
          seats.updateSeatStatus(data.seatIds, "available");
          seats.updateHeldSeats(data.seatIds, "remove");
          seats.updateUserHeldSeats(data.seatIds, "remove");

          // Remove from locally held seats
          setLocallyHeldSeats((prev: Set<string>) => {
            const newSet = new Set(prev);
            data.seatIds.forEach((seatId: string) => newSet.delete(seatId));
            return newSet;
          });
        },
        // Seat cancel book update from cron (order expiration)
        (data: { seatIds: string[]; schedule_id: number; status: number }) => {
          if (isCleaningUp) return;
          
          seats.updateSeatStatus(data.seatIds, "available");
          seats.updateHeldSeats(data.seatIds, "remove");
          seats.updateUserHeldSeats(data.seatIds, "remove");

          // Remove from locally held seats
          setLocallyHeldSeats((prev: Set<string>) => {
            const newSet = new Set(prev);
            data.seatIds.forEach((seatId: string) => newSet.delete(seatId));
            return newSet;
          });
        },
        // Joined room
        (data: { room: string }) => {
          if (isCleaningUp) return;
          
          console.log("Joined room:", data.room);
          retryCount = 0; // Reset retry count on successful connection
        },
        // Error
        (data: { msg: string }) => {
          if (isCleaningUp) return;
          
          console.error("Socket error:", data.msg);
          
          // Handle specific error types
          if (data.msg && data.msg.includes("No held seats found for this schedule")) {
            console.log("Handling 'No held seats found' error - clearing held seats");
            // Clear all held seats to prevent conflicts
            setLocallyHeldSeats(new Set());
            seats.updateHeldSeats([], "remove");
            seats.updateUserHeldSeats([], "remove");
            
            // Don't show toast for this specific error as it's handled gracefully
            return;
          }
          
          // Show toast for other errors
          toast.error("Socket connection error: " + data.msg);
        },
        // Error message
        (data: { msg: string }) => {
          if (isCleaningUp) return;
          
          console.error("Socket error message:", data.msg);
          
          // Handle specific error types
          if (data.msg && data.msg.includes("No held seats found for this schedule")) {
            console.log("Handling 'No held seats found' error message - clearing held seats");
            // Clear all held seats to prevent conflicts
            setLocallyHeldSeats(new Set());
            seats.updateHeldSeats([], "remove");
            seats.updateUserHeldSeats([], "remove");
            
            // Don't show toast for this specific error as it's handled gracefully
            return;
          }
          
          // Show toast for other errors
          toast.error("Socket connection error: " + data.msg);
        }
      );
    };

    const cleanup = setupListeners();
    
    return () => {
      isCleaningUp = true;
      if (cleanup) {
        cleanup();
      }
    };
  }, [schedules.selectedSchedule, socket.socketConnected]);

  // Join schedule room when schedule changes
  useEffect(() => {
    if (schedules.selectedSchedule && socket.socketConnected) {
      console.log("Joining schedule room:", schedules.selectedSchedule.id);
      socket.joinSchedule(schedules.selectedSchedule.id);
    }
  }, [schedules.selectedSchedule, socket.socketConnected]);

  // Auto refetch seats when locallyHeldSeats is cleared (due to socket error)
  useEffect(() => {
    if (locallyHeldSeats.size === 0 && schedules.selectedSchedule) {
      console.log("Socket error recovery - clearing held seats");
      // Clear any held seats to prevent conflicts
      seats.updateHeldSeats([], "remove");
      seats.updateUserHeldSeats([], "remove");
    }
  }, [locallyHeldSeats.size, schedules.selectedSchedule]);

  // Auto reconnect when socket is disconnected
  useEffect(() => {
    if (!socket.socketConnected && schedules.selectedSchedule) {
      console.log("Socket disconnected, attempting to reconnect...");
      
      // Clear any held seats to prevent conflicts
      setLocallyHeldSeats(new Set());
      seats.updateHeldSeats([], "remove");
      seats.updateUserHeldSeats([], "remove");
      
      // Try to reconnect after a short delay
      const reconnectTimer = setTimeout(() => {
        if (schedules.selectedSchedule) {
          console.log("Attempting to rejoin schedule room after disconnect");
          socket.joinSchedule(schedules.selectedSchedule.id);
        }
      }, 2000);
      
      return () => clearTimeout(reconnectTimer);
    }
  }, [socket.socketConnected, schedules.selectedSchedule]);

  // Helper function to find adjacent seat for couple seats
  const findAdjacentSeat = (
    seat: EmployeeBookingSeat
  ): EmployeeBookingSeat | null => {
    const currentCol = parseInt(seat.column);
    const adjacentCol = currentCol + 1;

    // Find the adjacent seat in the same row
    const adjacentSeat = seats.seats.find(
      (s) => s.row === seat.row && s.column === adjacentCol.toString()
    );

    return adjacentSeat || null;
  };

  // Helper function to check if a seat is part of a couple seat pair
  const isPartOfCoupleSeat = (seat: EmployeeBookingSeat): boolean => {
    const currentCol = parseInt(seat.column);
    const prevCol = currentCol - 1;
    const nextCol = currentCol + 1;

    // Check if this seat is adjacent to a couple seat
    const prevSeat = seats.seats.find(
      (s) => s.row === seat.row && s.column === prevCol.toString()
    );
    const nextSeat = seats.seats.find(
      (s) => s.row === seat.row && s.column === nextCol.toString()
    );

    return !!(
      (prevSeat &&
        (prevSeat.seat_type?.seat_type_name.toLowerCase().includes("couple") ||
          prevSeat.seat_type?.seat_type_name.toLowerCase().includes("đôi"))) ||
      (nextSeat &&
        (nextSeat.seat_type?.seat_type_name.toLowerCase().includes("couple") ||
          nextSeat.seat_type?.seat_type_name.toLowerCase().includes("đôi")))
    );
  };

  // Helper function to validate couple seat selection
  const validateCoupleSeatSelection = (
    selectedSeats: any[]
  ): { isValid: boolean; coupleSeatCount: number } => {
    // Get couple seat type ID from seat types
    const coupleSeatType = seats.seatTypes.find(
      (st) =>
        st.seat_type_name.toLowerCase().includes("couple") ||
        st.seat_type_name.toLowerCase().includes("đôi")
    );

    if (!coupleSeatType) {
      return { isValid: true, coupleSeatCount: 0 };
    }

    const coupleSeats = selectedSeats.filter(
      (seat) => seat.seat_type_id === coupleSeatType.id
    );

    return {
      isValid: coupleSeats.length % 2 === 0,
      coupleSeatCount: coupleSeats.length,
    };
  };

  // Seat selection logic with orphan checking and couple seat handling
  const handleSeatClick = async (seat: EmployeeBookingSeat) => {
    if (seat.status === "occupied") return;

    const isSelected = seats.selectedSeats.find((s) => s.id === seat.id);
    const isHeldByUser = seats.isSeatOwnedByUser(seat.id);
    const isHeldByOther = seats.isSeatHeldByOther(seat.id);
    const isCoupleSeat =
      (seat.seat_type?.seat_type_name.toLowerCase().includes("couple") ||
        seat.seat_type?.seat_type_name.toLowerCase().includes("đôi")) ??
      false;

    // Debug logging for seat status
    console.log("Seat click status check:", {
      seatId: seat.id,
      seatStatus: seat.status,
      isSelected: !!isSelected,
      isHeldByUser,
      isHeldByOther,
      userHeldSeats: seats.userHeldSeats,
      heldSeats: seats.heldSeats,
      selectedSeats: seats.selectedSeats.map((s) => s.id),
    });

    // Prevent interaction with seats held by other users (Redis holds or status = 2)
    // But allow interaction with seats held by the current user
    if (
      (isHeldByOther && !isHeldByUser) ||
      (seat.status === "reserved" && !isHeldByUser)
    ) {
      toast.error(
        "This seat is currently held by another user and cannot be selected."
      );
      return;
    }

    if (isSelected) {
      // Deselect seat and its adjacent seat if it's a couple seat
      const seatsToDeselect = [seat.id];

      // Check if this is a couple seat or part of a couple seat pair
      if (isCoupleSeat || isPartOfCoupleSeat(seat)) {
        // Find the partner seat from the selected seats array
        // This is more reliable than checking adjacent seats in the layout
        const coupleSeatType = seats.seatTypes.find(
          (st) =>
            st.seat_type_name.toLowerCase().includes("couple") ||
            st.seat_type_name.toLowerCase().includes("đôi")
        );

        if (coupleSeatType) {
          // Find all couple seats in the same row that are currently selected
          const selectedCoupleSeats = seats.selectedSeats.filter(
            (s) => s.seat_type_id === coupleSeatType.id && s.row === seat.row
          );

          // Find the partner seat (adjacent couple seat in the same row)
          const currentCol = parseInt(seat.column);
          const partnerSeat = selectedCoupleSeats.find((s) => {
            const seatCol = parseInt(s.column);
            return Math.abs(seatCol - currentCol) === 1; // Adjacent seats
          });

          if (partnerSeat) {
            seatsToDeselect.push(partnerSeat.id);
          }
        }
      }

      // Then update state (after Redis operation)
      seatsToDeselect.forEach((seatId) => {
        seats.setSelectedSeats(
          seats.selectedSeats.filter((s) => s.id !== seatId)
        );
        cart.removeFromCart(seatId);
      });

      // Update held seats state
      if (isHeldByUser) {
        seats.updateUserHeldSeats(seatsToDeselect, "remove");
        setLocallyHeldSeats((prev: Set<string>) => {
          const newSet = new Set(prev);
          seatsToDeselect.forEach((seatId) => newSet.delete(seatId));
          return newSet;
        });
      }
    } else if (isHeldByUser) {
      // Handle seat held by current user - allow selection/deselection (UI only)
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
        console.log("Removing seat from payload:", {
          seatId: seat.id,
          currentPayload: seats.selectedSeats.map((s) => s.id),
        });

        // Handle couple seat deselection (UI payload only)
        let seatsToRemove = [seat.id];

        if (isCoupleSeat || isPartOfCoupleSeat(seat)) {
          // Find the adjacent seat
          const adjacentSeat = findAdjacentSeat(seat);
          if (adjacentSeat) {
            // Check if adjacent seat is also selected
            const isAdjacentSelected = seats.selectedSeats.find(
              (s) => s.id === adjacentSeat.id
            );
            if (isAdjacentSelected) {
              seatsToRemove.push(adjacentSeat.id);
              console.log(
                "Deselecting couple seat pair from UI:",
                seatsToRemove
              );
            }
          }
        }

        // Update UI state only (no Redis interaction)
        seatsToRemove.forEach((seatId) => {
          cart.removeFromCart(seatId);
        });
        seats.setSelectedSeats(
          seats.selectedSeats.filter((s) => !seatsToRemove.includes(s.id))
        );

        console.log(
          "UI-only deselection completed. Seats still held in Redis:",
          seats.userHeldSeats
        );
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

      // Handle couple seat selection
      if (isCoupleSeat) {
        const adjacentSeat = findAdjacentSeat(seat);
        if (!adjacentSeat) {
          toast.error(
            "Couple seat requires an adjacent seat. Please select a different couple seat."
          );
          return;
        }

        // Check if adjacent seat is also a couple seat
        const isAdjacentCouple =
          adjacentSeat.seat_type?.seat_type_name
            .toLowerCase()
            .includes("couple") ||
          adjacentSeat.seat_type?.seat_type_name.toLowerCase().includes("đôi");

        if (!isAdjacentCouple) {
          toast.error(
            "Couple seat must be paired with another couple seat. Please select a different couple seat."
          );
          return;
        }

        if (adjacentSeat.status === "occupied") {
          toast.error(
            "The adjacent seat is occupied. Please select a different couple seat."
          );
          return;
        }

        if (seats.isSeatHeldByOther(adjacentSeat.id)) {
          toast.error(
            "The adjacent seat is held by another user. Please select a different couple seat."
          );
          return;
        }

        // Check orphan seat rule for both seats
        const orphanCheck1 = seats.checkOrphanSeatRule(seat);
        const orphanCheck2 = seats.checkOrphanSeatRule(adjacentSeat);

        if (
          (orphanCheck1.hasOrphan && !orphanCheck1.isNearSoldOut) ||
          (orphanCheck2.hasOrphan && !orphanCheck2.isNearSoldOut)
        ) {
          flow.showOrphanWarning({
            seatId: `${seat.row}${seat.column}`,
            orphanSeat:
              (orphanCheck1.orphanSeat ? `${orphanCheck1.orphanSeat.row}${orphanCheck1.orphanSeat.column}` : "") ||
              (orphanCheck2.orphanSeat ? `${orphanCheck2.orphanSeat.row}${orphanCheck2.orphanSeat.column}` : "") ||
              "",
            alternatives: [
              ...(orphanCheck1.alternatives || []).map(seat => `${seat.row}${seat.column}`),
              ...(orphanCheck2.alternatives || []).map(seat => `${seat.row}${seat.column}`),
            ],
            isNearSoldOut:
              orphanCheck1.isNearSoldOut || orphanCheck2.isNearSoldOut,
            onConfirm: () => {
              const newSeat1 = {
                id: seat.id,
                row: seat.row,
                column: seat.column,
                audience_type: "adult" as const,
                price: parseInt(seat.seat_type!.seat_type_price, 10),
                seat_type_id: seat.seat_type!.id,
              };
              const newSeat2 = {
                id: adjacentSeat.id,
                row: adjacentSeat.row,
                column: adjacentSeat.column,
                audience_type: "adult" as const,
                price: parseInt(adjacentSeat.seat_type!.seat_type_price, 10),
                seat_type_id: adjacentSeat.seat_type!.id,
              };
              seats.setSelectedSeats([
                ...seats.selectedSeats,
                newSeat1,
                newSeat2,
              ]);
              flow.closeOrphanWarning();
            },
          });
          return;
        }

        // Select both seats
        const newSeat1 = {
          id: seat.id,
          row: seat.row,
          column: seat.column,
          audience_type: "adult" as const,
          price: parseInt(seat.seat_type.seat_type_price, 10),
          seat_type_id: seat.seat_type.id,
        };
        const newSeat2 = {
          id: adjacentSeat.id,
          row: adjacentSeat.row,
          column: adjacentSeat.column,
          audience_type: "adult" as const,
          price: parseInt(adjacentSeat.seat_type!.seat_type_price, 10),
          seat_type_id: adjacentSeat.seat_type!.id,
        };
        seats.setSelectedSeats([...seats.selectedSeats, newSeat1, newSeat2]);
        return;
      }

      const orphanCheck = seats.checkOrphanSeatRule(seat);

      if (orphanCheck.hasOrphan && !orphanCheck.isNearSoldOut) {
        flow.showOrphanWarning({
          seatId: `${seat.row}${seat.column}`,
          orphanSeat: orphanCheck.orphanSeat ? `${orphanCheck.orphanSeat.row}${orphanCheck.orphanSeat.column}` : "",
          alternatives: orphanCheck.alternatives.map(seat => `${seat.row}${seat.column}`),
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

  // Add selected seats to cart
  const addToCart = () => {
    if (!schedules.selectedSchedule || seats.selectedSeats.length === 0) {
      toast.error("Please select seats first");
      return;
    }

    // Validate couple seat selection
    // const validation = validateCoupleSeatSelection(seats.selectedSeats);
    // if (!validation.isValid) {
    //   // Show couple seat warning modal
    //   flow.showCoupleSeatWarning({
    //     selectedCount: validation.coupleSeatCount,
    //     onCorrect: () => {
    //       // Remove all couple seats from selection
    //       const coupleSeatType = seats.seatTypes.find(
    //         (st) =>
    //           st.seat_type_name.toLowerCase().includes("couple") ||
    //           st.seat_type_name.toLowerCase().includes("đôi")
    //       );

    //       const validSeats = coupleSeatType
    //         ? seats.selectedSeats.filter(
    //             (seat) => seat.seat_type_id !== coupleSeatType.id
    //           )
    //         : seats.selectedSeats;

    //       seats.setSelectedSeats(validSeats);
    //       flow.closeCoupleSeatWarning();
    //     },
    //     onCancel: () => {
    //       flow.closeCoupleSeatWarning();
    //     },
    //   });
    //   return;
    // }
    // if (seats.selectedSeats.length === 0) {
    //   console.error("No seats selected");
    //   return;
    // }

    // Build payload of all seats user wants to hold
    const selectedSeatIds = seats.selectedSeats.map((seat) => seat.id);
    const previouslyHeldSeats = seats.userHeldSeats;

    console.log("=== SEAT PAYLOAD CREATION ===");
    console.log("Previously held seats:", previouslyHeldSeats);
    console.log("Current selected seats:", selectedSeatIds);

    // Release ALL previously held seats first
    if (previouslyHeldSeats.length > 0) {
      console.log("Releasing ALL previously held seats:", previouslyHeldSeats);
      socket.releaseSeats(schedules.selectedSchedule.id, previouslyHeldSeats);
      seats.updateUserHeldSeats(previouslyHeldSeats, "remove");
    }

    // Hold ALL current selected seats as new payload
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

    // Update locally held seats
    setLocallyHeldSeats(new Set(selectedSeatIds));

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
    paymentMethodId: string,
    selectedPromotion: Promotion | null
  ) => {
    await payment.processPayment(
      cart.cart,
      schedules.selectedSchedule!,
      customerId,
      paymentMethodId,
      selectedPromotion,
      (orderData) => {
        // Success callback
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
          seats.updateUserHeldSeats(seats.heldSeats, "remove");
          setLocallyHeldSeats(new Set()); // Clear locally held seats after booking
        }

        // Save ticket info to localStorage for success page
        const ticketInfo = {
          ticketId: orderData?.id || "success",
          movieName: movies.selectedMovie?.name || "Unknown Movie",
          showTime: schedules.selectedSchedule?.start_movie_time || "Unknown Time",
          theater: `Room ${schedules.selectedSchedule?.cinemaRoom?.id || "Unknown"}`,
          seats: cart.cart
            .filter((item) => item.type === "ticket")
            .map((item) => item.name),
          price: cart.getTotalPrice(),
        };
        localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));

        // For cash payments, show modal instead of redirecting
        if (paymentMethodId === "1") {
          setCashOrderData(orderData);
          setShowCashSuccessModal(true);
        } else {
          // Redirect to success page with order details for online payments
          const paymentMethodName = paymentMethodId === "1" ? "Cash" : "Online";
          const redirectUrl = `/booking/result?status=success&orderId=${orderData?.id || ""}&total=${cart.getTotalPrice()}&paymentMethod=${paymentMethodName}&transactionId=${orderData?.transaction_id || ""}&isAdmin=true`;
          window.location.href = redirectUrl;
        }
      },
      (error) => {
        // Error callback - redirect to failure page
        const redirectUrl = `/booking/result?status=failure&message=${encodeURIComponent(error)}&isAdmin=true`;
        window.location.href = redirectUrl;
      },
      // Cash modal callback
      (cashOrderData) => {
        // Success callback for cash payments
        if (schedules.selectedSchedule && seats.heldSeats.length > 0) {
          socket.releaseSeats(schedules.selectedSchedule.id, seats.heldSeats);
          seats.updateHeldSeats(seats.heldSeats, "remove");
          seats.updateUserHeldSeats(seats.heldSeats, "remove");
          setLocallyHeldSeats(new Set()); // Clear locally held seats after booking
        }

        // Save ticket info to localStorage for success page
        const ticketInfo = {
          ticketId: cashOrderData?.id || "success",
          movieName: movies.selectedMovie?.name || "Unknown Movie",
          showTime: schedules.selectedSchedule?.start_movie_time || "Unknown Time",
          theater: `Room ${schedules.selectedSchedule?.cinemaRoom?.id || "Unknown"}`,
          seats: cart.cart
            .filter((item) => item.type === "ticket")
            .map((item) => item.name),
          price: cart.getTotalPrice(),
        };
        localStorage.setItem("latest_ticket", JSON.stringify(ticketInfo));

        setCashOrderData(cashOrderData);
        setShowCashSuccessModal(true);
      }
    );
  };

  // Reset entire booking flow
  const resetBooking = () => {
    if (schedules.selectedSchedule && seats.userHeldSeats.length > 0) {
      socket.releaseSeats(schedules.selectedSchedule.id, seats.userHeldSeats);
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
    // The seats are already held in Redis, so we just restore the UI state
    const ticketsInCart = cart.getTicketItems();
    const restoredSeats = ticketsInCart.map((ticket) => ({
      id: ticket.id as string,
      row: ticket.name.split("-")[0].slice(0, -1),
      column: ticket.name.split("-")[0].slice(-1),
      audience_type: ticket.audience_type || "adult",
      price: ticket.price,
      seat_type_id: 1,
    }));

    // Restore seats to UI selection (they remain held in Redis)
    seats.setSelectedSeats(restoredSeats);

    // Clear the cart since we're going back to seat selection
    cart.clearCart();

    console.log(
      "Going back to seat selection. Seats held in Redis:",
      seats.userHeldSeats
    );
    console.log(
      "Seats restored to UI:",
      restoredSeats.map((s) => s.id)
    );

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
    // coupleSeatWarning: flow.coupleSeatWarning,
    closeOrphanWarning: flow.closeOrphanWarning,

    // Socket state
    socketConnected: socket.socketConnected,

    // Loading states
    loading: payment.loading,

    // Confirmation modal state
    showConfirmationModal,
    orderData,
    setShowConfirmationModal,
    showCashSuccessModal,
    setShowCashSuccessModal,
    cashOrderData,
    setCashOrderData,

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
