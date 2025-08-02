import { useState, useEffect, useCallback } from "react";
import {
  EmployeeBookingSeat,
  EmployeeBookingSeatType,
  EmployeeBookingSelectedSeat,
} from "@/constants/employee-booking";
import { seatsApi } from "@/api";
import { useUserId } from "@/hooks/use-user-id";
import { socketService } from "@/lib/socket";
import { useQuery } from "@tanstack/react-query";

export function useSeatss(scheduleId: number | null) {
  const [seats, setSeats] = useState<EmployeeBookingSeat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<
    EmployeeBookingSelectedSeat[]
  >([]);
  const [heldSeats, setHeldSeats] = useState<string[]>([]);
  const [userHeldSeats, setUserHeldSeats] = useState<string[]>([]); // Track seats held by current user
  const [loading, setLoading] = useState(false);

  const userId = useUserId();

  const fetchSeats = async (scheduleId: number) => {
    try {
      setLoading(true);
      const responseData = (await seatsApi.getScheduleSeats(scheduleId)) as any;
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
            return "reserved"; // This will be handled by getComprehensiveSeatStatus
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
            return null;
          }
          return {
            id: apiSeat.seat.id,
            row: apiSeat.seat.seat_row,
            column: apiSeat.seat.seat_column,
            status: mapStatus(apiSeat.status),
            seat_type: apiSeat.seat.seatType,
          };
        })
        .filter(Boolean);

      setSeats(transformedSeats as EmployeeBookingSeat[]);
    } catch (error) {
      console.error("Error fetching seats:", error);
    } finally {
      setLoading(false);
    }
  };

  const {
    data: seatTypes = [],
    isLoading: seatTypesLoading,
    refetch: fetchSeatTypes,
  } = useQuery({
    queryKey: ["employee-booking-seat-types"],
    queryFn: async () => {
      const data = await seatsApi.getSeatTypes();
      return data;
    },
    staleTime: 10 * 60 * 1000,
    gcTime: 20 * 60 * 1000,
  });

  // Check orphan seat rule
  const checkOrphanSeatRule = (targetSeat: EmployeeBookingSeat) => {
    const sameRowSeats = seats.filter((s) => s.row === targetSeat.row);
    const sortedRowSeats = sameRowSeats.sort(
      (a, b) => parseInt(a.column) - parseInt(b.column)
    );

    const totalSeats = seats.length;
    const availableSeats = seats.filter(
      (s) =>
        s.status === "available" &&
        !selectedSeats.find((sel) => sel.id === s.id)
    ).length;
    const occupancyRate = ((totalSeats - availableSeats) / totalSeats) * 10;
    // Tăng ngưỡng từ85% lên 90% để ít cảnh báo hơn
    const isNearSoldOut = occupancyRate >= 90;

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

    let orphanSeats: string[] = [];
    let alternatives: string[] = [];

    for (let i = 0; i < sortedRowSeats.length; i++) {
      const currentSeat = sortedRowSeats[i];
      const currentStatus = seatStatusMap.get(currentSeat.id);

      if (currentStatus !== "available") continue;

      const leftSeat = i > 0 ? sortedRowSeats[i - 1] : null;
      const rightSeat =
        i < sortedRowSeats.length - 1 ? sortedRowSeats[i + 1] : null;

      const leftStatus = leftSeat ? seatStatusMap.get(leftSeat.id) : "occupied";
      const rightStatus = rightSeat
        ? seatStatusMap.get(rightSeat.id)
        : "occupied";

      const isOrphaned =
        leftStatus !== "available" && rightStatus !== "available";

      if (isOrphaned) {
        orphanSeats.push(`${currentSeat.row}${currentSeat.column}`);
      }
    }

    const targetIndex = sortedRowSeats.findIndex((s) => s.id === targetSeat.id);
    if (targetIndex !== -1) {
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
    }

    const hasOrphan = orphanSeats.length > 0;

    return {
      hasOrphan,
      orphanSeat: orphanSeats[0],
      isNearSoldOut,
      alternatives: [...new Set(alternatives)],
      // Luôn cảnh báo khi có ghế lẻ, không phụ thuộc vào occupancy rate
      severity: hasOrphan ? "warning" : "none",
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

  const updateSeatStatus = (
    seatIds: string[],
    status: "available" | "reserved" | "occupied"
  ) => {
    setSeats((prevSeats) => {
      if (prevSeats.length > 0) {
        const updated = prevSeats.map((seat) =>
          seatIds.includes(seat.id) ? { ...seat, status } : seat
        );
        return [...updated];
      }
      return prevSeats;
    });
  };

  const updateHeldSeats = (seatIds: string[], action: "add" | "remove") => {
    setHeldSeats((prev) => {
      if (action === "add") {
        return [...new Set([...prev, ...seatIds])];
      } else {
        return prev.filter((id) => !seatIds.includes(id));
      }
    });
  };

  // Manage seats held by the current user
  const updateUserHeldSeats = (seatIds: string[], action: "add" | "remove") => {
    setUserHeldSeats((prev) => {
      if (action === "add") {
        return [...new Set([...prev, ...seatIds])];
      } else {
        return prev.filter((id) => !seatIds.includes(id));
      }
    });
  };

  // Check if a seat is held by the current user (can be released)
  const isSeatOwnedByUser = (seatId: string): boolean => {
    return userHeldSeats.includes(seatId);
  };

  // Check if a seat is held by someone else (cannot be interacted with)
  const isSeatHeldByOther = (seatId: string): boolean => {
    // Only check Redis holds - ignore database "reserved" status as it's now interactable
    const isHeldInRedis =
      heldSeats.includes(seatId) && !userHeldSeats.includes(seatId);

    return isHeldInRedis;
  };

  // Get comprehensive seat status considering both Redis holds and database status
  const getComprehensiveSeatStatus = (
    seatId: string
  ): "available" | "occupied" | "held" | "user-held" => {
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) return "available";

    // Check if occupied/booked in database
    if (seat.status === "occupied") return "occupied";

    // Check if held by current user (Redis)
    if (userHeldSeats.includes(seatId)) return "user-held";

    // Check if held by others (Redis)
    if (heldSeats.includes(seatId)) return "held";

    // Check if seat has status = 2 (pending order) - treat as held by others
    if (seat.status === "reserved") return "held";

    // Otherwise available
    return "available";
  };

  const handleSeatSelect = useCallback(
    (seat: any) => {
      if (!scheduleId) return;

      const scheduleIdNumber = scheduleId;
      const isSelected = selectedSeats.find((s) => s.id === seat.id);

      if (isSelected) {
        // Deselect seat
        setSelectedSeats((prev) => prev.filter((s) => s.id !== seat.id));
        if (socketService.getConnectionStatus()) {
          socketService.releaseSeats(
            scheduleIdNumber,
            [seat.id],
            userId || undefined
          );
        } else {
          console.warn("Socket not connected - cannot release seats");
        }
      } else {
        // Select seat
        if (seat.status === "available") {
          setSelectedSeats((prev) => [...prev, seat]);
          if (socketService.getConnectionStatus()) {
            socketService.holdSeats(
              scheduleIdNumber,
              [seat.id],
              userId || undefined
            );
          } else {
            console.warn("Socket not connected - cannot hold seats");
          }
        }
      }
    },
    [scheduleId, selectedSeats, userId]
  );

  const clearSelectedSeats = useCallback(() => {
    if (scheduleId && selectedSeats.length > 0) {
      const scheduleIdNumber = scheduleId;
      const seatIds = selectedSeats.map((seat) => seat.id);
      if (socketService.getConnectionStatus()) {
        socketService.releaseSeats(
          scheduleIdNumber,
          seatIds,
          userId || undefined
        );
      } else {
        console.warn("Socket not connected - cannot release seats");
      }
      setSelectedSeats([]);
    }
  }, [scheduleId, selectedSeats, userId]);

  useEffect(() => {
    fetchSeatTypes();
  }, []);

  useEffect(() => {
    if (scheduleId) {
      fetchSeats(scheduleId);
    }
  }, [scheduleId]);

  const resetSeats = () => {
    setSelectedSeats([]);
    setHeldSeats([]);
    setUserHeldSeats([]);
  };

  return {
    seats,
    seatTypes,
    selectedSeats,
    setSelectedSeats,
    heldSeats,
    userHeldSeats,
    loading,
    updateSeatStatus,
    updateHeldSeats,
    updateUserHeldSeats,
    isSeatOwnedByUser,
    isSeatHeldByOther,
    getComprehensiveSeatStatus,
    checkOrphanSeatRule,
    handleSeatTypeChange,
    resetSeats,
    handleSeatSelect,
    clearSelectedSeats,
    fetchSeatTypes,
    seatTypesLoading,
  };
}
