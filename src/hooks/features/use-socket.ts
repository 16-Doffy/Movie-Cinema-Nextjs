import { useState, useEffect } from "react";
import { socketService } from "@/lib/socket";

export function useSocket() {
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    console.log("🚀 Initializing socket hook...");

    // Initialize Socket.IO connection with error handling
    try {
      socketService.connect();
      const initialStatus = socketService.getConnectionStatus();
      setSocketConnected(initialStatus);
    } catch (error) {
      console.error("Failed to initialize socket connection:", error);
      setSocketConnected(false);
    }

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

    // Periodic connection status check
    const statusCheckInterval = setInterval(() => {
      const currentStatus = socketService.getConnectionStatus();
      if (currentStatus !== socketConnected) {
        console.log("🔄 Connection status mismatch detected, updating...");
        setSocketConnected(currentStatus);
      }
    }, 2000); // Check every 2 seconds

    // Cleanup on unmount
    return () => {
      clearInterval(statusCheckInterval);
      if (typeof window !== "undefined") {
        window.removeEventListener(
          "socketConnected",
          handleSocketStatusChange as EventListener
        );
      }
      try {
        socketService.disconnect();
      } catch (error) {
        console.error("Error disconnecting socket:", error);
      }
    };
  }, []);

  const holdSeats = (scheduleId: number, seatIds: string[]) => {
    if (!socketConnected) {
      console.warn("⚠️ Socket not connected - seat hold operation skipped");
      return false;
    }
    return socketService.holdSeats(scheduleId, seatIds);
  };

  const releaseSeats = (scheduleId: number, seatIds: string[]) => {
    if (!socketConnected) {
      console.warn("⚠️ Socket not connected - seat release operation skipped");
      return false;
    }
    return socketService.releaseSeats(scheduleId, seatIds);
  };

  const joinSchedule = (scheduleId: number) => {
    console.log("🎯 Hook: Attempting to join schedule:", {
      scheduleId,
      socketConnected,
    });

    if (!socketConnected) {
      console.warn("⚠️ Socket not connected - join schedule operation skipped");
      // Try to get fresh connection status
      const freshStatus = socketService.getConnectionStatus();
      if (freshStatus) {
        console.log("🔄 Fresh connection status is true, updating hook state");
        setSocketConnected(true);
        return socketService.joinSchedule(scheduleId);
      }
      return false;
    }
    return socketService.joinSchedule(scheduleId);
  };

  const setupSeatListeners = (
    onSeatHoldUpdate: (data: {
      seatIds: string[];
      schedule_id: number;

      status: number;
    }) => void,
    onSeatCancelHoldUpdate: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => void,
    onSeatBookedUpdate: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => void,
    onSeatCancelBookUpdate?: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => void,
    onSeatCancelBookUpdateCron?: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number;
    }) => void,
    onJoinedRoom?: (data: { room: string }) => void,
    onError?: (data: { msg: string }) => void,
    onErrorMessage?: (data: { msg: string }) => void
  ) => {
    socketService.onSeatHoldUpdate(onSeatHoldUpdate);
    socketService.onSeatCancelHoldUpdate(onSeatCancelHoldUpdate);
    socketService.onSeatBookedUpdate(onSeatBookedUpdate);

    if (onSeatCancelBookUpdate) {
      socketService.onSeatCancelBookUpdate(onSeatCancelBookUpdate);
    }
    if (onSeatCancelBookUpdateCron) {
      socketService.onSeatCancelBookUpdateCron(onSeatCancelBookUpdateCron);
    }
    if (onJoinedRoom) {
      socketService.onJoinedRoom(onJoinedRoom);
    }
    if (onError) {
      socketService.onError(onError);
    }
    if (onErrorMessage) {
      socketService.onErrorMessage(onErrorMessage);
    }

    // Return cleanup function
    return () => {
      socketService.off("seat_hold_update", onSeatHoldUpdate);
      socketService.off("seat_cancel_hold_update", onSeatCancelHoldUpdate);
      socketService.off("seat_booked_update", onSeatBookedUpdate);
      if (onSeatCancelBookUpdate) {
        socketService.off("seat_cancel_book_update", onSeatCancelBookUpdate);
      }
      if (onSeatCancelBookUpdateCron) {
        socketService.off(
          "seat_cancel_book_update_cron",
          onSeatCancelBookUpdateCron
        );
      }
      if (onJoinedRoom) {
        socketService.off("joined_room", onJoinedRoom);
      }
      if (onError) {
        socketService.off("error", onError);
      }
      if (onErrorMessage) {
        socketService.off("error_message", onErrorMessage);
      }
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
