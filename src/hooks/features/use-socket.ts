import { useState, useEffect } from "react";
import { socketService } from "@/lib/socket";

export function useSocket() {
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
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

    // Cleanup on unmount
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener(
          "socketConnected",
          handleSocketStatusChange as EventListener
        );
      }
      socketService.disconnect();
    };
  }, []);

  const holdSeats = (scheduleId: number, seatIds: string[]) => {
    socketService.holdSeats(scheduleId, seatIds);
  };

  const releaseSeats = (scheduleId: number, seatIds: string[]) => {
    socketService.releaseSeats(scheduleId, seatIds);
  };

  const joinSchedule = (scheduleId: number) => {
    socketService.joinSchedule(scheduleId);
  };

  const setupSeatListeners = (
    onSeatHoldUpdate: (data: { seatIds: string[]; schedule_id: number; status: number }) => void,
    onSeatCancelHoldUpdate: (data: { seatIds: string[]; schedule_id: number; status: number }) => void,
    onSeatBookedUpdate: (data: { seatIds: string[]; schedule_id: number; status: number }) => void,
    onJoinedRoom: (data: { room: string }) => void,
    onError: (data: { msg: string }) => void
  ) => {
    socketService.onSeatHoldUpdate(onSeatHoldUpdate);
    socketService.onSeatCancelHoldUpdate(onSeatCancelHoldUpdate);
    socketService.onSeatBookedUpdate(onSeatBookedUpdate);
    socketService.onJoinedRoom(onJoinedRoom);
    socketService.onError(onError);

    // Return cleanup function
    return () => {
      socketService.off("seat_hold_update", onSeatHoldUpdate);
      socketService.off("seat_cancel_hold_update", onSeatCancelHoldUpdate);
      socketService.off("seat_booked_update", onSeatBookedUpdate);
      socketService.off("joined_room", onJoinedRoom);
      socketService.off("error", onError);
    };
  };

  return {
    socketConnected,
    holdSeats,
    releaseSeats,
    joinSchedule,
    setupSeatListeners,
  };
} 