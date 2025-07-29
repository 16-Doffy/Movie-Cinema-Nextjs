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

export function useSeats(scheduleId: number | null) {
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

  // Check same row rule - người dùng chỉ được chọn ghế trong cùng một hàng
  const checkSameRowRule = (targetSeat: EmployeeBookingSeat) => {
    // Nếu chưa có ghế nào được chọn, cho phép chọn
    if (selectedSeats.length === 0) {
      return {
        isValid: true,
        message: "",
        selectedRow: targetSeat.row,
      };
    }

    // Kiểm tra xem có ghế nào đã được chọn ở hàng khác không
    const firstSelectedSeat = selectedSeats[0];
    const firstSelectedRow = firstSelectedSeat.row;
    const targetRow = targetSeat.row;

    // Nếu đang chọn ghế ở hàng khác với ghế đầu tiên đã chọn
    if (firstSelectedRow !== targetRow) {
      return {
        isValid: false,
        message: `Bạn đã chọn ghế ở hàng ${firstSelectedRow}. Vui lòng chỉ chọn ghế trong cùng một hàng.`,
        selectedRow: firstSelectedRow,
        targetRow: targetRow,
      };
    }

    // Nếu cùng hàng, cho phép chọn
    return {
      isValid: true,
      message: "",
      selectedRow: targetRow,
    };
  };

  // Check orphan seat rule - cho admin (giữ nguyên logic cũ)
  const checkOrphanSeatRule = (targetSeat: EmployeeBookingSeat) => {
    if (selectedSeats.length === 0) {
      return {
        hasOrphan: false,
        orphanSeat: null,
        isNearSoldOut: false,
        alternatives: [],
        severity: "none" as const,
      };
    }

    // Find all seats in the same row as the target seat
    const sameRowSeats = seats.filter((seat) => seat.row === targetSeat.row);
    const availableSeats = sameRowSeats.filter((seat) => seat.status === "available");
    const selectedSeatsInRow = selectedSeats.filter((seat) => seat.row === targetSeat.row);

    // Calculate occupancy rate
    const totalSeatsInRow = sameRowSeats.length;
    const occupiedSeatsInRow = sameRowSeats.filter((seat) => seat.status === "occupied").length;
    const selectedSeatsInRowCount = selectedSeatsInRow.length;
    const occupancyRate = (occupiedSeatsInRow + selectedSeatsInRowCount) / totalSeatsInRow;

    // Check if adding this seat would create orphan seats
    const wouldCreateOrphan = selectedSeatsInRowCount > 0 && 
      selectedSeatsInRow.some((selected) => {
        const selectedIndex = sameRowSeats.findIndex((seat) => seat.id === selected.id);
        const targetIndex = sameRowSeats.findIndex((seat) => seat.id === targetSeat.id);
        
        // Check if there are gaps between selected seats
        const minIndex = Math.min(selectedIndex, targetIndex);
        const maxIndex = Math.max(selectedIndex, targetIndex);
        
        for (let i = minIndex + 1; i < maxIndex; i++) {
          const seat = sameRowSeats[i];
          if (seat.status === "available" && !selectedSeatsInRow.find(s => s.id === seat.id)) {
            return true; // Found a gap, would create orphan
          }
        }
        return false;
      });

    // Find orphan seats and alternatives
    const orphanSeats = availableSeats.filter((seat) => {
      if (selectedSeatsInRow.find(s => s.id === seat.id)) return false;
      
      const seatIndex = sameRowSeats.findIndex((s) => s.id === seat.id);
      const hasAdjacentSelected = selectedSeatsInRow.some((selected) => {
        const selectedIndex = sameRowSeats.findIndex((s) => s.id === selected.id);
        return Math.abs(seatIndex - selectedIndex) === 1;
      });
      
      return !hasAdjacentSelected;
    });

    const alternatives = availableSeats.filter((seat) => {
      if (selectedSeatsInRow.find(s => s.id === seat.id)) return false;
      
      const seatIndex = sameRowSeats.findIndex((s) => s.id === seat.id);
      const hasAdjacentSelected = selectedSeatsInRow.some((selected) => {
        const selectedIndex = sameRowSeats.findIndex((s) => s.id === selected.id);
        return Math.abs(seatIndex - selectedIndex) === 1;
      });
      
      return hasAdjacentSelected;
    });

    const hasOrphan = orphanSeats.length > 0;
    const isNearSoldOut = occupancyRate > 0.8;

    return {
      hasOrphan,
      orphanSeat: orphanSeats[0] || null,
      isNearSoldOut,
      alternatives: [...new Set(alternatives)],
      severity: hasOrphan ? "warning" as const : "none" as const,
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
    checkSameRowRule,
    checkOrphanSeatRule,
    handleSeatTypeChange,
    resetSeats,
    handleSeatSelect,
    clearSelectedSeats,
    fetchSeatTypes,
    seatTypesLoading,
    fetchSeats, // expose fetchSeats
  };
}
