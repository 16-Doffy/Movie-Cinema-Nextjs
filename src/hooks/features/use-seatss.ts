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

  // Check orphan seat rule with advanced validation logic
  const checkOrphanSeatRule = (
    targetSeat: EmployeeBookingSeat,
    options: {
      mode?: "strict" | "lenient";
      ignoreCategories?: boolean;
      highlight?: boolean;
    } = {}
  ) => {
    const {
      mode = "strict",
      ignoreCategories = false,
      highlight = true,
    } = options;

    const sameRowSeats = seats.filter((s) => s.row === targetSeat.row);
    const sortedRowSeats = sameRowSeats.sort(
      (a, b) => parseInt(a.column) - parseInt(b.column)
    );

    // Calculate occupancy rate for this specific row only
    const rowTotalSeats = sameRowSeats.length;
    const rowAvailableSeats = sameRowSeats.filter(
      (s) =>
        s.status === "available" &&
        !selectedSeats.find((sel) => sel.id === s.id)
    ).length;
    const rowOccupancyRate =
      ((rowTotalSeats - rowAvailableSeats) / rowTotalSeats) * 100;
    const isRowNearSoldOut = rowOccupancyRate >= 70;

    // Get couple seat type ID (assuming it's ID 2 based on the codebase)
    const coupleSeatTypeId = 2;

    const seatStatusMap = new Map<
      string,
      "available" | "selected" | "occupied" | "reserved" | "couple"
    >();

    // Build seat status map
    sortedRowSeats.forEach((seat) => {
      if (
        selectedSeats.find((s) => s.id === seat.id) ||
        seat.id === targetSeat.id
      ) {
        // Check if this is a couple seat selection
        const selectedSeat = selectedSeats.find((s) => s.id === seat.id);
        const isCoupleSeat =
          selectedSeat?.seat_type_id === coupleSeatTypeId ||
          seat.seat_type?.id === coupleSeatTypeId;

        seatStatusMap.set(seat.id, isCoupleSeat ? "couple" : "selected");
      } else if (seat.status === "occupied" || seat.status === "reserved") {
        seatStatusMap.set(seat.id, seat.status);
      } else {
        seatStatusMap.set(seat.id, "available");
      }
    });

    let orphanSeats: string[] = [];
    let alternatives: string[] = [];

    // Find selectable blocks (consecutive available seats)
    const findSelectableBlocks = () => {
      const blocks: Array<{
        start: number;
        end: number;
        seats: EmployeeBookingSeat[];
      }> = [];
      let currentBlock: EmployeeBookingSeat[] = [];
      let currentStart = -1;

      for (let i = 0; i < sortedRowSeats.length; i++) {
        const seat = sortedRowSeats[i];
        const status = seatStatusMap.get(seat.id);

        if (status === "available") {
          if (currentBlock.length === 0) {
            currentStart = i;
          }
          currentBlock.push(seat);
        } else {
          if (currentBlock.length > 0) {
            blocks.push({
              start: currentStart,
              end: i - 1,
              seats: [...currentBlock],
            });
            currentBlock = [];
            currentStart = -1;
          }
        }
      }

      // Add the last block if it exists
      if (currentBlock.length > 0) {
        blocks.push({
          start: currentStart,
          end: sortedRowSeats.length - 1,
          seats: [...currentBlock],
        });
      }

      return blocks;
    };

    const selectableBlocks = findSelectableBlocks();

    // Check for orphan seats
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

      // Don't consider a seat orphaned if it's adjacent to a couple seat
      const isAdjacentToCouple =
        leftStatus === "couple" || rightStatus === "couple";

      if (isAdjacentToCouple) continue;

      // Check if this seat would be orphaned
      const isOrphaned =
        leftStatus !== "available" && rightStatus !== "available";

      if (isOrphaned) {
        // In lenient mode, check if there's an alternative way to select the same number of seats
        if (mode === "lenient") {
          const currentBlock = selectableBlocks.find(
            (block) => block.start <= i && block.end >= i
          );

          if (currentBlock) {
            const blockSize = currentBlock.seats.length;
            const selectedCount = selectedSeats.length;

            // If the block is smaller than or equal to the number of seats needed,
            // it's acceptable to leave orphan seats
            if (blockSize <= selectedCount) {
              continue;
            }
          }
        }

        // Check category boundaries (unless ignoreCategories is true)
        if (!ignoreCategories) {
          const currentCategory = currentSeat.seat_type?.id;
          const leftCategory = leftSeat?.seat_type?.id;
          const rightCategory = rightSeat?.seat_type?.id;

          // If adjacent seats have different categories, it's not an orphan
          if (
            leftCategory !== currentCategory ||
            rightCategory !== currentCategory
          ) {
            continue;
          }
        }

        orphanSeats.push(`${currentSeat.row}${currentSeat.column}`);
      }
    }

    // Find alternatives for the target seat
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

    // Determine severity
    let severity: "none" | "warning" | "high" = "none";
    if (hasOrphan) {
      if (mode === "strict") {
        severity = "high";
      } else {
        severity = "warning";
      }
    }

    // Don't show orphan warning if this row is near sold out (allow more flexible seating)
    const shouldShowWarning = hasOrphan && !isRowNearSoldOut;

    return {
      hasOrphan: shouldShowWarning,
      orphanSeat: orphanSeats[0],
      isNearSoldOut: isRowNearSoldOut,
      alternatives: [...new Set(alternatives)],
      severity: shouldShowWarning ? severity : "none",
      orphanSeats: orphanSeats,
      mode,
      ignoreCategories,
      highlight,
      selectableBlocks: selectableBlocks.map((block) => ({
        start: block.start,
        end: block.end,
        size: block.seats.length,
        seats: block.seats.map((s) => `${s.row}${s.column}`),
      })),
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

  // Helper function to check if a seat is a couple seat type
  const isCoupleSeatType = (seat: EmployeeBookingSeat): boolean => {
    return seat.seat_type?.id === 2; // Assuming couple seat type ID is 2
  };

  // Comprehensive selection validation system
  const validateSelection = (
    validators: Array<{
      type:
        | "noOrphanSeats"
        | "consecutiveSeats"
        | "minimumSelectedPlaces"
        | "companionSeats";
      mode?: "strict" | "lenient";
      ignoreCategories?: boolean;
      highlight?: boolean;
      minimum?: number;
      enabled?: boolean;
    }> = []
  ) => {
    const results = {
      isValid: true,
      errors: [] as string[],
      warnings: [] as string[],
      orphanSeats: [] as string[],
      nonConsecutiveSeats: [] as string[],
      missingCompanionSeats: [] as string[],
    };

    // No orphan seats validator
    const noOrphanValidator = validators.find(
      (v) => v.type === "noOrphanSeats"
    );
    if (noOrphanValidator) {
      // Find the corresponding seat from the seats array for the first selected seat
      const firstSelectedSeat = selectedSeats[0];
      const targetSeat = firstSelectedSeat
        ? seats.find((s) => s.id === firstSelectedSeat.id)
        : seats[0];

      if (targetSeat) {
        const orphanResult = checkOrphanSeatRule(targetSeat, {
          mode: noOrphanValidator.mode || "strict",
          ignoreCategories: noOrphanValidator.ignoreCategories || false,
          highlight: noOrphanValidator.highlight !== false,
        });

        if (orphanResult.hasOrphan) {
          results.isValid = false;
          results.orphanSeats = orphanResult.orphanSeats;
          results.errors.push(
            `Orphan seats detected: ${orphanResult.orphanSeats.join(", ")}`
          );
        }
      }
    }

    // Consecutive seats validator
    const consecutiveValidator = validators.find(
      (v) => v.type === "consecutiveSeats"
    );
    if (consecutiveValidator && selectedSeats.length > 1) {
      const sortedSelected = selectedSeats.sort((a, b) => {
        if (a.row !== b.row) return a.row.localeCompare(b.row);
        return parseInt(a.column) - parseInt(b.column);
      });

      let isConsecutive = true;
      const nonConsecutive: string[] = [];

      for (let i = 1; i < sortedSelected.length; i++) {
        const prev = sortedSelected[i - 1];
        const curr = sortedSelected[i];

        // Check if seats are in the same row and adjacent
        const sameRow = prev.row === curr.row;
        const adjacent =
          Math.abs(parseInt(curr.column) - parseInt(prev.column)) === 1;
        const sameCategory = prev.seat_type_id === curr.seat_type_id;

        if (!sameRow || !adjacent || !sameCategory) {
          isConsecutive = false;
          nonConsecutive.push(`${curr.row}${curr.column}`);
        }
      }

      if (!isConsecutive) {
        results.isValid = false;
        results.nonConsecutiveSeats = nonConsecutive;
        results.errors.push(
          `Non-consecutive seats detected: ${nonConsecutive.join(", ")}`
        );
      }
    }

    // Minimum selected places validator
    const minimumValidator = validators.find(
      (v) => v.type === "minimumSelectedPlaces"
    );
    if (minimumValidator && minimumValidator.minimum) {
      if (selectedSeats.length < minimumValidator.minimum) {
        results.isValid = false;
        results.errors.push(
          `Minimum ${minimumValidator.minimum} seats required, but only ${selectedSeats.length} selected`
        );
      }
    }

    // Companion seats validator
    const companionValidator = validators.find(
      (v) => v.type === "companionSeats"
    );
    if (companionValidator && companionValidator.enabled !== false) {
      const companionSeatTypeId = 2; // Assuming companion seats have type ID 2
      const accessibleSeatTypeIds = [3, 4]; // Assuming accessible seats have type IDs 3 and 4

      const companionSeats = selectedSeats.filter(
        (s) => s.seat_type_id === companionSeatTypeId
      );
      const accessibleSeats = selectedSeats.filter((s) =>
        accessibleSeatTypeIds.includes(s.seat_type_id || 0)
      );

      for (const companionSeat of companionSeats) {
        const hasAdjacentAccessible = accessibleSeats.some((accessibleSeat) => {
          const sameRow = companionSeat.row === accessibleSeat.row;
          const adjacent =
            Math.abs(
              parseInt(companionSeat.column) - parseInt(accessibleSeat.column)
            ) === 1;
          return sameRow && adjacent;
        });

        if (!hasAdjacentAccessible) {
          results.isValid = false;
          results.missingCompanionSeats.push(
            `${companionSeat.row}${companionSeat.column}`
          );
        }
      }

      if (results.missingCompanionSeats.length > 0) {
        results.errors.push(
          `Companion seats must be adjacent to accessible seats: ${results.missingCompanionSeats.join(
            ", "
          )}`
        );
      }
    }

    return results;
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
    isCoupleSeatType,
    getComprehensiveSeatStatus,
    checkOrphanSeatRule,
    validateSelection,
    handleSeatTypeChange,
    resetSeats,
    handleSeatSelect,
    clearSelectedSeats,
    fetchSeatTypes,
    seatTypesLoading,
  };
}
