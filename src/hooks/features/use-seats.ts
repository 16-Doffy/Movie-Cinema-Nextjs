import { useState, useEffect } from "react";
import {
  EmployeeBookingSeat,
  EmployeeBookingSeatType,
  EmployeeBookingSelectedSeat,
  API_URL,
} from "@/constants/employee-booking";

export function useSeats(scheduleId: number | null) {
  const [seats, setSeats] = useState<EmployeeBookingSeat[]>([]);
  const [seatTypes, setSeatTypes] = useState<EmployeeBookingSeatType[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<EmployeeBookingSelectedSeat[]>([]);
  const [heldSeats, setHeldSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSeats = async (scheduleId: number) => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/scheduleseat/${scheduleId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const responseData = await response.json();

      const seatData = Array.isArray(responseData) ? responseData : responseData.data || [];

      if (!Array.isArray(seatData)) {
        console.error("Seats data is not an array:", responseData);
        setSeats([]);
        return;
      }

      const mapStatus = (status: number) => {
        switch (status) {
          case 1: return "available";
          case 2: return "reserved";
          case 3: return "occupied";
          default: return "available";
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

  // Check orphan seat rule
  const checkOrphanSeatRule = (targetSeat: EmployeeBookingSeat) => {
    const sameRowSeats = seats.filter((s) => s.row === targetSeat.row);
    const sortedRowSeats = sameRowSeats.sort(
      (a, b) => parseInt(a.column) - parseInt(b.column)
    );

    const totalSeats = seats.length;
    const availableSeats = seats.filter(
      (s) => s.status === "available" && !selectedSeats.find((sel) => sel.id === s.id)
    ).length;
    const occupancyRate = ((totalSeats - availableSeats) / totalSeats) * 100;
    const isNearSoldOut = occupancyRate >= 85;

    const seatStatusMap = new Map<string, "available" | "selected" | "occupied" | "reserved">();

    sortedRowSeats.forEach((seat) => {
      if (selectedSeats.find((s) => s.id === seat.id) || seat.id === targetSeat.id) {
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
      const rightSeat = i < sortedRowSeats.length - 1 ? sortedRowSeats[i + 1] : null;

      const leftStatus = leftSeat ? seatStatusMap.get(leftSeat.id) : "occupied";
      const rightStatus = rightSeat ? seatStatusMap.get(rightSeat.id) : "occupied";

      const isOrphaned = leftStatus !== "available" && rightStatus !== "available";

      if (isOrphaned) {
        orphanSeats.push(`${currentSeat.row}${currentSeat.column}`);
      }
    }

    const targetIndex = sortedRowSeats.findIndex((s) => s.id === targetSeat.id);
    if (targetIndex !== -1) {
      const leftSeat = targetIndex > 0 ? sortedRowSeats[targetIndex - 1] : null;
      const rightSeat = targetIndex < sortedRowSeats.length - 1 ? sortedRowSeats[targetIndex + 1] : null;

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

  const updateSeatStatus = (seatIds: string[], status: "available" | "reserved" | "occupied") => {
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
  };

  return {
    seats,
    seatTypes,
    selectedSeats,
    setSelectedSeats,
    heldSeats,
    loading,
    checkOrphanSeatRule,
    handleSeatTypeChange,
    updateSeatStatus,
    updateHeldSeats,
    resetSeats,
  };
} 