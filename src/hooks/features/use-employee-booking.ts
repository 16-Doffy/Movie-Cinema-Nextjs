import { useState, useEffect, useCallback, useRef } from "react";
import {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
  EmployeeBookingSeatType,
  EmployeeBookingSeat,
  EmployeeBookingProduct,
  EmployeeBookingSelectedSeat,
  EmployeeBookingCartItem,
  EMPLOYEE_BOOKING_STEPS,
  API_URL,
} from "@/constants/employee-booking";
import { socketService } from "@/lib/socket";

export function useEmployeeBooking() {
  const [movies, setMovies] = useState<EmployeeBookingMovie[]>([]);
  const [schedules, setSchedules] = useState<EmployeeBookingSchedule[]>([]);
  const [selectedMovie, setSelectedMovie] =
    useState<EmployeeBookingMovie | null>(null);
  const [selectedSchedule, setSelectedSchedule] =
    useState<EmployeeBookingSchedule | null>(null);
  const [seats, setSeats] = useState<EmployeeBookingSeat[]>([]);
  const [seatTypes, setSeatTypes] = useState<EmployeeBookingSeatType[]>([]);
  const [products, setProducts] = useState<EmployeeBookingProduct[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<
    EmployeeBookingSelectedSeat[]
  >([]);
  const [cart, setCart] = useState<EmployeeBookingCartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<(typeof EMPLOYEE_BOOKING_STEPS)[number]>(
    EMPLOYEE_BOOKING_STEPS[0]
  );
  const [heldSeats, setHeldSeats] = useState<string[]>([]);
  const [socketConnected, setSocketConnected] = useState(false);
  const [orphanWarning, setOrphanWarning] = useState<{
    isOpen: boolean;
    seatId: string;
    orphanSeat: string;
    alternatives: string[];
    isNearSoldOut: boolean;
    onConfirm: () => void;
  } | null>(null);
  const [schedulesTimeout, setSchedulesTimeout] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [allSchedules, setAllSchedules] = useState<EmployeeBookingSchedule[]>(
    []
  );

  useEffect(() => {
    fetchMovies();
    fetchSeatTypes();
    fetchProducts();

    // Initialize Socket.IO connection
    socketService.connect();
    setSocketConnected(socketService.getConnectionStatus());

    // Listen for socket connection status changes
    const handleSocketStatusChange = (event: CustomEvent) => {
      const connected = event.detail.connected;
      setSocketConnected(connected);
    };

    if (typeof window !== "undefined") {
      window.addEventListener(
        "socketConnected",
        handleSocketStatusChange as EventListener
      );
    }

    const handleSeatHoldUpdate = (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => {
      // Always update seats regardless of current page schedule for real-time across tabs
      const statusText =
        data.status === 1
          ? ("available" as const)
          : data.status === 2
          ? ("reserved" as const)
          : ("occupied" as const);
      console.log(
        `🔄 Updating seats ${data.seatIds.join(
          ", "
        )} to ${statusText} for schedule ${data.schedule_id}`
      );

      // Update seat status in real-time (this will update seats if we're on the right schedule)
      setSeats((prevSeats) => {
        // Only update if we have seats loaded and they match this schedule
        if (prevSeats.length > 0) {
          console.log(
            "🔍 Before update - affected seats:",
            prevSeats
              .filter((s) => data.seatIds.includes(s.id))
              .map((s) => ({ id: s.id, status: s.status }))
          );

          const updated = prevSeats.map((seat) =>
            data.seatIds.includes(seat.id)
              ? {
                  ...seat,
                  status: statusText,
                }
              : seat
          );

          console.log(
            "🔍 After update - affected seats:",
            updated
              .filter((s) => data.seatIds.includes(s.id))
              .map((s) => ({ id: s.id, status: s.status }))
          );

          console.log(
            "💺 Updated seats array:",
            updated.filter((s) => data.seatIds.includes(s.id))
          );

          // Force a re-render by ensuring the array reference changes
          return [...updated];
        }
        return prevSeats;
      });

      // Update held seats if status is HELD
      if (data.status === 2) {
        // SeatStatus.HELD
        setHeldSeats((prev) => {
          const newHeld = [...new Set([...prev, ...data.seatIds])];
          console.log("🔒 Updated held seats:", newHeld);
          return newHeld;
        });
      }
    };

    const handleSeatCancelHoldUpdate = (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => {
      console.log("📥 Received seat cancel hold update:", data);
      console.log(
        `🔓 Releasing seats ${data.seatIds.join(", ")} for schedule ${
          data.schedule_id
        }`
      );

      setSeats((prevSeats) => {
        if (prevSeats.length > 0) {
          const updated = prevSeats.map((seat) =>
            data.seatIds.includes(seat.id)
              ? { ...seat, status: "available" as const }
              : seat
          );
          console.log(
            "💺 Released seats:",
            updated.filter((s) => data.seatIds.includes(s.id))
          );
          return updated;
        }
        return prevSeats;
      });

      // Remove from held seats
      setHeldSeats((prev) => {
        const newHeld = prev.filter((id) => !data.seatIds.includes(id));
        console.log("🔓 Updated held seats after release:", newHeld);
        return newHeld;
      });
    };

    const handleSeatBookedUpdate = (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => {
      console.log("📥 Received seat booked update:", data);
      console.log(
        `🎫 Booking seats ${data.seatIds.join(", ")} for schedule ${
          data.schedule_id
        }`
      );

      setSeats((prevSeats) => {
        if (prevSeats.length > 0) {
          const updated = prevSeats.map((seat) =>
            data.seatIds.includes(seat.id)
              ? { ...seat, status: "occupied" as const }
              : seat
          );
          console.log(
            "💺 Booked seats:",
            updated.filter((s) => data.seatIds.includes(s.id))
          );
          return updated;
        }
        return prevSeats;
      });

      // Remove from held seats when booked
      setHeldSeats((prev) => {
        const newHeld = prev.filter((id) => !data.seatIds.includes(id));
        console.log("🎫 Updated held seats after booking:", newHeld);
        return newHeld;
      });
    };

    const handleJoinedRoom = (data: { room: string }) => {
      console.log("📥 Received joined room confirmation:", data);
      console.log("✅ Joined room successfully:", data.room);
    };

    const handleError = (data: { msg: string }) => {
      console.error("📥 Received Socket error:", data);
      alert(`Socket error: ${data.msg}`);
    };

    // Register event listeners with corrected method names
    socketService.onSeatHoldUpdate(handleSeatHoldUpdate);
    socketService.onSeatCancelHoldUpdate(handleSeatCancelHoldUpdate);
    socketService.onSeatBookedUpdate(handleSeatBookedUpdate);
    socketService.onJoinedRoom(handleJoinedRoom);
    socketService.onError(handleError);

    // Cleanup on unmount
    return () => {
      socketService.off("seat_hold_update", handleSeatHoldUpdate);
      socketService.off("seat_cancel_hold_update", handleSeatCancelHoldUpdate);
      socketService.off("seat_booked_update", handleSeatBookedUpdate);
      socketService.off("joined_room", handleJoinedRoom);
      socketService.off("error", handleError);

      if (typeof window !== "undefined") {
        window.removeEventListener(
          "socketConnected",
          handleSocketStatusChange as EventListener
        );
      }

      socketService.disconnect();
    };
  }, []);

  useEffect(() => {
    if (selectedMovie) {
      // Reset timeout state when a new movie is selected
      setSchedulesTimeout(false);

      // Set a timeout to show "no schedules" message after 3 seconds
      const timeoutId = setTimeout(() => {
        if (schedules.length === 0) {
          setSchedulesTimeout(true);
        }
      }, 3000);

      fetchSchedules(selectedMovie.id);

      // Cleanup timeout on unmount or when movie changes
      return () => {
        clearTimeout(timeoutId);
      };
    } else {
      // Reset states when no movie is selected
      setSchedules([]);
      setSchedulesTimeout(false);
      setSelectedDate(null);
      setAvailableDates([]);
      setAllSchedules([]);
    }
  }, [selectedMovie]);

  useEffect(() => {
    if (selectedSchedule) {
      fetchSeats(selectedSchedule.id);
      // Join the schedule room for real-time updates
      socketService.joinSchedule(selectedSchedule.id);
    }
  }, [selectedSchedule]);

  const fetchMovies = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/movies`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setMovies(data);
    } catch (error) {
      console.error("Error fetching movies:", error);
    }
  };

  const fetchSeatTypes = async () => {
    try {
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/seat-types`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setSeatTypes(data);
    } catch (error) {
      console.error("Error fetching seat types:", error);
    }
  };

  const fetchSchedules = async (movieId: number) => {
    try {
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/schedules`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const responseData = await response.json();

      // Safely access the array, whether it's the response itself or nested.
      const data = Array.isArray(responseData)
        ? responseData
        : responseData.data || [];

      if (!Array.isArray(data)) {
        console.error("Schedules data is not an array:", responseData);
        setSchedules([]); // Clear or handle as an error state
        return;
      }

      // Filter schedules for the selected movie
      const movieSchedules = data.filter(
        (schedule: EmployeeBookingSchedule) =>
          schedule.movie && schedule.movie.id === movieId
      );

      // Store all schedules for filtering
      setAllSchedules(movieSchedules);

      // Extract unique dates from schedules
      const uniqueDates = Array.from(
        new Set(
          movieSchedules.map((schedule: EmployeeBookingSchedule) =>
            new Date(schedule.start_movie_time).toDateString()
          )
        )
      ).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

      setAvailableDates(uniqueDates);

      // Set first available date as selected if none selected
      if (uniqueDates.length > 0 && !selectedDate) {
        const firstDate = uniqueDates[0];
        setSelectedDate(firstDate);

        // Filter schedules by first date
        const filteredSchedules = movieSchedules.filter(
          (schedule: EmployeeBookingSchedule) =>
            new Date(schedule.start_movie_time).toDateString() === firstDate
        );
        setSchedules(filteredSchedules);
      } else if (selectedDate) {
        // Filter schedules by currently selected date
        const filteredSchedules = movieSchedules.filter(
          (schedule: EmployeeBookingSchedule) =>
            new Date(schedule.start_movie_time).toDateString() === selectedDate
        );
        setSchedules(filteredSchedules);
      } else {
        // No date selected, show all schedules
        setSchedules(movieSchedules);
      }

      // Reset timeout state when schedules are successfully loaded
      if (movieSchedules.length > 0) {
        setSchedulesTimeout(false);
      }
    } catch (error) {
      console.error("Error fetching schedules:", error);
    }
  };

  const fetchSeats = async (scheduleId: number) => {
    try {
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/scheduleseat/${scheduleId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const responseData = await response.json();

      const seatData = Array.isArray(responseData)
        ? responseData
        : responseData.data || [];

      if (!Array.isArray(seatData)) {
        console.error("Seats data is not an array:", responseData);
        setSeats([]);
        return;
      }

      const mapStatus = (status: number) => {
        switch (status) {
          case 1:
            return "available";
          case 2:
            return "reserved";
          case 3:
            return "occupied";
          default:
            return "available";
        }
      };

      const transformedSeats = seatData
        .map((apiSeat: any) => {
          if (!apiSeat.seat) {
            console.error("Invalid seat data from API:", apiSeat);
            return null; // or some default seat structure
          }
          return {
            id: apiSeat.seat.id,
            row: apiSeat.seat.seat_row,
            column: apiSeat.seat.seat_column,
            status: mapStatus(apiSeat.status),
            seat_type: apiSeat.seat.seatType,
          };
        })
        .filter(Boolean); // Filter out any null entries

      console.log("🪑 Fetched seats for schedule", scheduleId, ":");
      console.log(
        "First 5 seats:",
        transformedSeats
          .slice(0, 5)
          .map(
            (s) =>
              s && { id: s.id, row: s.row, column: s.column, status: s.status }
          )
      );
      console.log(
        "Looking for A1, A2:",
        transformedSeats.filter((s) => s && (s.id === "A1" || s.id === "A2"))
      );

      setSeats(transformedSeats as EmployeeBookingSeat[]);
    } catch (error) {
      console.error("Error fetching seats:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      } else {
        console.error("❌ Failed to fetch products:", response.statusText);
        // Fallback to empty array if API fails
        setProducts([]);
      }
    } catch (error) {
      console.error("❌ Error fetching products:", error);
      // Fallback to empty array if API fails
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // // Check if a held seat belongs to the current user
  // const checkSeatOwnership = async (seatId: string): Promise<boolean> => {
  //   try {
  //     const token = sessionStorage.getItem("access_token");
  //     if (!token || !selectedSchedule) {
  //       return false;
  //     }

  //     // Call backend API to check seat ownership
  //     const response = await fetch(`${API_URL}/seat/check-ownership`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         seatId: seatId,
  //         scheduleId: selectedSchedule.id,
  //       }),
  //     });

  //     if (response.ok) {
  //       const data = await response.json();
  //       return data.isOwner === true;
  //     } else {
  //       // If API fails, assume seat belongs to another user for safety
  //       console.error("Failed to check seat ownership:", response.statusText);
  //       return false;
  //     }
  //   } catch (error) {
  //     console.error("Error checking seat ownership:", error);
  //     // If there's an error, assume seat belongs to another user for safety
  //     return false;
  //   }
  // };

  const handleSeatClick = async (seat: EmployeeBookingSeat) => {
    // Allow available and reserved (held) seats, but not occupied
    if (seat.status === "occupied") return;

    const isSelected = selectedSeats.find((s) => s.id === seat.id);
    const isHeld = seat.status === "reserved" || heldSeats.includes(seat.id);

    if (isSelected) {
      // For deselection, remove from selectedSeats and also from cart if present
      console.log(`🔓 Deselecting seat ${seat.row}${seat.column}`);
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
      
      // Also remove from cart if it exists there
      const isInCart = cart.find(item => item.type === "ticket" && item.id === seat.id);
      if (isInCart) {
        console.log(`🗑️ Removing seat ${seat.row}${seat.column} from cart`);
        setCart(cart.filter(item => !(item.type === "ticket" && item.id === seat.id)));
      }
      
      // Release from Redis
      if (selectedSchedule) {
        console.log(`🔓 Releasing seat ${seat.row}${seat.column} from Redis`);
        socketService.releaseSeats(selectedSchedule.id, [seat.id]);
      }
    } else if (isHeld) {
      // Handle held seat - allow selection, backend will validate ownership
      console.log(`🔄 Selecting held seat ${seat.row}${seat.column} - backend will validate ownership`);
      
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      const newSeat: EmployeeBookingSelectedSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult",
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };
      setSelectedSeats([...selectedSeats, newSeat]);
    } else {
      // Ensure seat_type and its price property exist before proceeding
      if (
        !seat.seat_type ||
        typeof seat.seat_type.seat_type_price === "undefined"
      ) {
        console.error("Seat is missing pricing information:", seat);
        return;
      }

      // Check orphan seat rule for selection
      const orphanCheckResult = checkOrphanSeatRule(seat);

      if (orphanCheckResult.hasOrphan && !orphanCheckResult.isNearSoldOut) {
        // Show custom warning modal
        const proceedWithSelection = () => {
          if (!seat.seat_type) return;

          const newSeat: EmployeeBookingSelectedSeat = {
            id: seat.id,
            row: seat.row,
            column: seat.column,
            audience_type: "adult",
            price: parseInt(seat.seat_type.seat_type_price, 10),
            seat_type_id: seat.seat_type.id,
          };
          setSelectedSeats([...selectedSeats, newSeat]);
          setOrphanWarning(null);
        };

        setOrphanWarning({
          isOpen: true,
          seatId: `${seat.row}${seat.column}`,
          orphanSeat: orphanCheckResult.orphanSeat || "",
          alternatives: orphanCheckResult.alternatives,
          isNearSoldOut: orphanCheckResult.isNearSoldOut,
          onConfirm: proceedWithSelection,
        });
        return;
      }

      const newSeat: EmployeeBookingSelectedSeat = {
        id: seat.id,
        row: seat.row,
        column: seat.column,
        audience_type: "adult",
        price: parseInt(seat.seat_type.seat_type_price, 10),
        seat_type_id: seat.seat_type.id,
      };
      setSelectedSeats([...selectedSeats, newSeat]);
    }
  };

  // Enhanced orphan seat rule checker based on industry best practices
  const checkOrphanSeatRule = (
    targetSeat: EmployeeBookingSeat
  ): {
    hasOrphan: boolean;
    orphanSeat?: string;
    isNearSoldOut: boolean;
    alternatives: string[];
    severity: "none" | "warning" | "error";
  } => {
    // Get all seats in the same row as the target seat
    const sameRowSeats = seats.filter((s) => s.row === targetSeat.row);
    const sortedRowSeats = sameRowSeats.sort(
      (a, b) => parseInt(a.column) - parseInt(b.column)
    );

    // Calculate venue occupancy for "near sold out" logic
    const totalSeats = seats.length;
    const availableSeats = seats.filter(
      (s) =>
        s.status === "available" &&
        !selectedSeats.find((sel) => sel.id === s.id)
    ).length;
    const occupancyRate = ((totalSeats - availableSeats) / totalSeats) * 100;
    const isNearSoldOut = occupancyRate >= 85; // 85% or higher is considered near sold out

    // Create seat status map including current selections
    const seatStatusMap = new Map<
      string,
      "available" | "selected" | "occupied" | "reserved"
    >();

    sortedRowSeats.forEach((seat) => {
      if (
        selectedSeats.find((s) => s.id === seat.id) ||
        seat.id === targetSeat.id
      ) {
        seatStatusMap.set(seat.id, "selected");
      } else if (seat.status === "occupied" || seat.status === "reserved") {
        seatStatusMap.set(seat.id, seat.status);
      } else {
        seatStatusMap.set(seat.id, "available");
      }
    });

    // Find potential orphan seats
    let orphanSeats: string[] = [];
    let alternatives: string[] = [];

    for (let i = 0; i < sortedRowSeats.length; i++) {
      const currentSeat = sortedRowSeats[i];
      const currentStatus = seatStatusMap.get(currentSeat.id);

      // Skip if current seat is not available
      if (currentStatus !== "available") continue;

      // Check adjacent seats
      const leftSeat = i > 0 ? sortedRowSeats[i - 1] : null;
      const rightSeat =
        i < sortedRowSeats.length - 1 ? sortedRowSeats[i + 1] : null;

      const leftStatus = leftSeat ? seatStatusMap.get(leftSeat.id) : "occupied";
      const rightStatus = rightSeat
        ? seatStatusMap.get(rightSeat.id)
        : "occupied";

      // A seat becomes orphaned if it's surrounded by non-available seats
      const isOrphaned =
        leftStatus !== "available" && rightStatus !== "available";

      if (isOrphaned) {
        orphanSeats.push(`${currentSeat.row}${currentSeat.column}`);
      }
    }

    // Generate alternatives by suggesting adjacent seats
    const targetIndex = sortedRowSeats.findIndex((s) => s.id === targetSeat.id);
    if (targetIndex !== -1) {
      // Look for available adjacent seats
      const leftSeat = targetIndex > 0 ? sortedRowSeats[targetIndex - 1] : null;
      const rightSeat =
        targetIndex < sortedRowSeats.length - 1
          ? sortedRowSeats[targetIndex + 1]
          : null;

      if (leftSeat && leftSeat.status === "available") {
        alternatives.push(`${leftSeat.row}${leftSeat.column}`);
      }
      if (rightSeat && rightSeat.status === "available") {
        alternatives.push(`${rightSeat.row}${rightSeat.column}`);
      }

      // Look for pairs of available seats in the same row
      for (let i = 0; i < sortedRowSeats.length - 1; i++) {
        const seat1 = sortedRowSeats[i];
        const seat2 = sortedRowSeats[i + 1];

        if (
          seat1.status === "available" &&
          seat2.status === "available" &&
          !selectedSeats.find((s) => s.id === seat1.id) &&
          !selectedSeats.find((s) => s.id === seat2.id)
        ) {
          alternatives.push(
            `${seat1.row}${seat1.column}-${seat2.row}${seat2.column}`
          );
        }
      }
    }

    const hasOrphan = orphanSeats.length > 0;

    return {
      hasOrphan,
      orphanSeat: orphanSeats[0], // Return first orphan seat found
      isNearSoldOut,
      alternatives: [...new Set(alternatives)], // Remove duplicates
      severity: hasOrphan ? (isNearSoldOut ? "warning" : "warning") : "none",
    };
  };

  const handleSeatTypeChange = (seatId: string, seatTypeId: number) => {
    const selectedSeatType = seatTypes.find((type) => type.id === seatTypeId);
    if (!selectedSeatType) return;

    setSelectedSeats(
      selectedSeats.map((seat) =>
        seat.id === seatId
          ? {
              ...seat,
              seat_type_id: seatTypeId,
              price: parseInt(selectedSeatType.seat_type_price),
            }
          : seat
      )
    );
  };

  const addToCart = () => {
    if (!selectedSchedule || selectedSeats.length === 0) {
      alert("Please select seats first");
      return;
    }

    // Filter out seats that are already in cart to avoid duplication
    const ticketsInCart = cart.filter((item) => item.type === "ticket");
    const newSeats = selectedSeats.filter(
      (seat) => !ticketsInCart.find((ticket) => ticket.id === seat.id)
    );

    if (newSeats.length === 0) {
      console.log("ℹ️ All selected seats are already in cart");
      setSelectedSeats([]);
      setStep("products");
      return;
    }

    // Hold ALL selected seats via Socket.IO (including existing ones for refresh)
    const allSelectedSeatIds = selectedSeats.map((seat) => seat.id);
    console.log("🔒 addToCart - About to hold ALL selected seats:", {
      scheduleId: selectedSchedule.id,
      allSelectedSeatIds,
      totalSelectedSeats: allSelectedSeatIds.length,
      newSeatsOnly: newSeats.map((s) => s.id),
      newSeatsCount: newSeats.length,
    });
    socketService.holdSeats(selectedSchedule.id, allSelectedSeatIds);

    const ticketItems: EmployeeBookingCartItem[] = newSeats.map((seat) => {
      const seatType = seatTypes.find((type) => type.id === seat.seat_type_id);
      return {
        type: "ticket",
        id: seat.id,
        name: `${seat.row}${seat.column} - ${
          seatType?.seat_type_name || "Standard"
        }`,
        quantity: 1,
        price: seat.price,
        audience_type: seat.audience_type,
      };
    });

    setCart([...cart, ...ticketItems]);
    setSelectedSeats([]);
    setStep("products");
  };

  const addProductToCart = (product: EmployeeBookingProduct) => {
    const existingItem = cart.find(
      (item) => item.type === "product" && item.id === product.id
    );
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          type: "product",
          id: product.id,
          name: product.name,
          quantity: 1,
          price: (() => {
            const basePrice = parseFloat(product.price);
            const isCombo = product.type?.toLowerCase() === "combo";
            const discountRate = (product.discount || 0) * 0.01;
            const hasDiscount = discountRate > 0;

            return isCombo && hasDiscount
              ? basePrice - basePrice * discountRate
              : basePrice;
          })(),
        },
      ]);
    }
  };

  const updateCartQuantity = (itemId: string | number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(cart.filter((item) => item.id !== itemId));
    } else {
      setCart(
        cart.map((item) =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const handlePayment = async () => {
    if (!selectedSchedule || cart.length === 0) {
      alert("Please select seats before completing the booking");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("access_token");

      // Get ticket items from cart
      const ticketSeats = cart
        .filter((item) => item.type === "ticket")
        .map((item) => ({
          id: item.id,
          seat_row: item.name.split(" - ")[0].slice(0, 1), // Extract row from "A5 - Standard"
          seat_column: item.name.split(" - ")[0].slice(1), // Extract column from "A5 - Standard"
          audience_type: item.audience_type || "adult",
        }));

      // Create order payload
      const orderData = {
        payment_method_id: "1", // Cash payment
        booking_date: new Date().toISOString(),
        total_prices: getTotalPrice().toString(),
        promotion_id: 1, // Default promotion
        schedule_id: selectedSchedule.id,
        seats: ticketSeats,
        products: cart
          .filter((item) => item.type === "product")
          .map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
      };

      const response = await fetch(`${API_URL}/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        // Release held seats after successful booking
        if (selectedSchedule && heldSeats.length > 0) {
          socketService.releaseSeats(selectedSchedule.id, heldSeats);
          setHeldSeats([]);
        }

        alert("Booking successful! Ticket has been created.");
        resetBooking();
      } else {
        const errorData = await response.json();
        console.error("Order creation failed:", errorData);
        throw new Error(errorData.message || "Booking failed");
      }
    } catch (error) {
      console.error("Error creating booking:", error);
      alert("Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetBooking = () => {
    // Release any held seats before resetting
    if (selectedSchedule && heldSeats.length > 0) {
      socketService.releaseSeats(selectedSchedule.id, heldSeats);
      setHeldSeats([]);
    }

    setSelectedMovie(null);
    setSelectedSchedule(null);
    setSelectedSeats([]);
    setCart([]);
    setStep("movie");
  };

  const closeOrphanWarning = () => {
    setOrphanWarning(null);
  };

  const handleDateSelection = (date: string) => {
    setSelectedDate(date);

    // Filter schedules by selected date
    const filteredSchedules = allSchedules.filter(
      (schedule: EmployeeBookingSchedule) =>
        new Date(schedule.start_movie_time).toDateString() === date
    );

    setSchedules(filteredSchedules);
    setSelectedSchedule(null); // Reset selected schedule when date changes
  };

  return {
    movies,
    schedules,
    schedulesTimeout,
    selectedDate,
    availableDates,
    handleDateSelection,
    selectedMovie,
    setSelectedMovie,
    selectedSchedule,
    setSelectedSchedule,
    seats,
    seatTypes,
    products,
    selectedSeats,
    setSelectedSeats,
    cart,
    setCart,
    loading,
    step,
    setStep,
    heldSeats,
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
  };
}
