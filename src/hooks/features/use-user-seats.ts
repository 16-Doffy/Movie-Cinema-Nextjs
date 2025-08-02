import { useState, useEffect, useCallback } from "react";
import { socketService } from "@/lib/socket";

export interface UserSeat {
  id: string;
  row: string;
  column: number;
  status: "available" | "reserved" | "occupied";
  seat_type: string;
  price: number;
}

export function useUserSeats(scheduleId: string | null) {
  const [seats, setSeats] = useState<UserSeat[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<UserSeat[]>([]);

  const mapStatus = useCallback((status: number): "available" | "reserved" | "occupied" => {
    switch (status) {
      case 1: return "available";
      case 2: return "reserved";
      case 3: return "occupied";
      default: return "available";
    }
  }, []);

  const fetchSeats = useCallback(async (scheduleId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`https://benestjs-production-shu.up.railway.app/api/seat/schedule/${scheduleId}`);
      const responseData = await response.json();
      const seatData = Array.isArray(responseData) ? responseData : responseData.data || [];

      if (!Array.isArray(seatData)) {
        console.error("Seats data is not an array:", responseData);
        setSeats([]);
        return;
      }

      const transformedSeats = seatData
        .map((apiSeat: any) => {
          if (!apiSeat || !apiSeat.seat) {
            console.error("Invalid seat data from API:", apiSeat);
            return null;
          }
          return {
            id: apiSeat.seat.id,
            row: apiSeat.seat.seat_row,
            column: apiSeat.seat.seat_column,
            status: mapStatus(apiSeat.status),
            seat_type: apiSeat.seat.seatType,
            price: apiSeat.seat.seatType?.seat_type_price || 45000,
          };
        })
        .filter(Boolean);

      setSeats(transformedSeats as UserSeat[]);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to fetch seats");
      setSeats([]);
      console.error("Error fetching seats:", error);
    } finally {
      setLoading(false);
    }
  }, [mapStatus]);

  // Socket integration for real-time updates
  useEffect(() => {
    if (!scheduleId) return;

    const scheduleIdNumber = parseInt(scheduleId);
    const socket = socketService.connect();

    // Hàm join khi đã kết nối
    const tryJoinSchedule = () => {
      if (socketService.getConnectionStatus()) {
        socketService.joinSchedule(scheduleIdNumber);
      }
    };

    // Nếu đã kết nối thì join luôn, chưa thì đợi sự kiện connect
    if (socketService.getConnectionStatus()) {
      tryJoinSchedule();
    } else {
      socket?.once('connect', tryJoinSchedule);
    }

    // Setup socket listeners
    const handleSeatHoldUpdate = (data: { seatIds: string[], schedule_id: number, status: number }) => {
      if (data.schedule_id === scheduleIdNumber) {
        setSeats(prev => prev.map(seat => {
          // Nếu ghế này đang được chính user chọn thì KHÔNG set reserved
          const isSelectedByMe = selectedSeats.some(s => s.id === seat.id);
          if (data.seatIds.includes(seat.id) && !isSelectedByMe) {
            return { ...seat, status: "reserved" };
          }
          return seat;
        }));
      }
    };

    const handleSeatBookedUpdate = (data: { seatIds: string[], schedule_id: number, status: number }) => {
      if (data.schedule_id === scheduleIdNumber) {
        setSeats(prev => prev.map(seat => 
          data.seatIds.includes(seat.id) 
            ? { ...seat, status: "occupied" }
            : seat
        ));
        // Remove booked seats from selected seats
        setSelectedSeats(prev => prev.filter(seat => !data.seatIds.includes(seat.id)));
      }
    };

    const handleSeatCancelHoldUpdate = (data: { seatIds: string[], schedule_id: number, status: number }) => {
      if (data.schedule_id === scheduleIdNumber) {
        setSeats(prev => prev.map(seat => 
          data.seatIds.includes(seat.id) 
            ? { ...seat, status: "available" }
            : seat
        ));
      }
    };

    const handleSeatCancelBookUpdate = (data: { seatIds: string[], schedule_id: number, status: number }) => {
      if (data.schedule_id === scheduleIdNumber) {
        setSeats(prev => prev.map(seat => 
          data.seatIds.includes(seat.id) 
            ? { ...seat, status: "available" }
            : seat
        ));
      }
    };

    // Register listeners
    socketService.onSeatHoldUpdate(handleSeatHoldUpdate);
    socketService.onSeatBookedUpdate(handleSeatBookedUpdate);
    socketService.onSeatCancelHoldUpdate(handleSeatCancelHoldUpdate);
    socketService.onSeatCancelBookUpdate(handleSeatCancelBookUpdate);

    // Cleanup function
    return () => {
      socket?.off('connect', tryJoinSchedule);
      socketService.removeAllListeners();
      socketService.disconnect();
    };
  }, [scheduleId, selectedSeats.map(s => s.id).join(",")]);

  // Fetch seats when scheduleId changes
  useEffect(() => {
    if (scheduleId) {
      fetchSeats(scheduleId);
    }
  }, [scheduleId, fetchSeats]);

  // Seat selection handlers
  const handleSeatSelect = useCallback((seat: UserSeat) => {
    if (!scheduleId) return;

    const scheduleIdNumber = parseInt(scheduleId);
    const isSelected = selectedSeats.find(s => s.id === seat.id);

    if (isSelected) {
      // Deselect seat
      setSelectedSeats(prev => prev.filter(s => s.id !== seat.id));
      if (socketService.getConnectionStatus()) {
        socketService.releaseSeats(scheduleIdNumber, [seat.id]);
      } else {
        console.warn('Socket not connected - cannot release seats');
      }
    } else {
      // Select seat
      if (seat.status === "available") {
        setSelectedSeats(prev => [...prev, seat]);
        if (socketService.getConnectionStatus()) {
          socketService.holdSeats(scheduleIdNumber, [seat.id]);
        } else {
          console.warn('Socket not connected - cannot hold seats');
        }
      }
    }
  }, [scheduleId, selectedSeats]);

  const clearSelectedSeats = useCallback(() => {
    if (scheduleId && selectedSeats.length > 0) {
      const scheduleIdNumber = parseInt(scheduleId);
      const seatIds = selectedSeats.map(seat => seat.id);
      if (socketService.getConnectionStatus()) {
        socketService.releaseSeats(scheduleIdNumber, seatIds);
      } else {
        console.warn('Socket not connected - cannot release seats');
      }
      setSelectedSeats([]);
    }
  }, [scheduleId, selectedSeats]);

  const retryFetch = useCallback(() => {
    if (scheduleId) {
      setError(null);
      fetchSeats(scheduleId);
    }
  }, [scheduleId, fetchSeats]);

  return {
    seats,
    selectedSeats,
    loading,
    error,
    handleSeatSelect,
    clearSelectedSeats,
    retryFetch,
    refetch: () => scheduleId && fetchSeats(scheduleId),
  };
} 