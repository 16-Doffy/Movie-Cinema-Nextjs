import { useState, useEffect, useCallback } from "react";
import { socketService } from "@/lib/socket";

export function useSocket() {
  const [socketConnected, setSocketConnected] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    console.log("🚀 Initializing socket hook...");
    setIsInitializing(true);

    // Initialize Socket.IO connection with error handling
    try {
      const socket = socketService.connect();
      if (socket) {
        const initialStatus = socketService.getConnectionStatus();
        setSocketConnected(initialStatus);
        console.log("✅ Socket initialized successfully");
      } else {
        console.warn("⚠️ Socket initialization failed");
        setSocketConnected(false);
      }
    } catch (error) {
      console.error("Failed to initialize socket connection:", error);
      setSocketConnected(false);
    } finally {
      setIsInitializing(false);
    }

    // Listen for socket connection status changes
    const handleSocketStatusChange = (event: CustomEvent) => {
      const connected = event.detail.connected;
      console.log("🔄 Socket status changed:", connected);
      setSocketConnected(connected);
    };

    if (typeof window !== "undefined") {
      window.addEventListener(
        "socketConnected",
        handleSocketStatusChange as EventListener
      );
    }

    // Periodic connection status check (less frequent)
    const statusCheckInterval = setInterval(() => {
      const currentStatus = socketService.getConnectionStatus();
      if (currentStatus !== socketConnected) {
        console.log("🔄 Connection status mismatch detected, updating...");
        setSocketConnected(currentStatus);
      }
    }, 5000); // Check every 5 seconds instead of 2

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

  const holdSeats = useCallback((scheduleId: number, seatIds: string[]) => {
    if (!socketConnected) {
      console.warn("⚠️ Socket not connected - seat hold operation skipped");
      return false;
    }
    
    console.log("🎯 Holding seats:", { scheduleId, seatIds });
    return socketService.holdSeats(scheduleId, seatIds);
  }, [socketConnected]);

  const releaseSeats = useCallback((scheduleId: number, seatIds: string[]) => {
    if (!socketConnected) {
      console.warn("⚠️ Socket not connected - seat release operation skipped");
      return false;
    }
    
    console.log("🎯 Releasing seats:", { scheduleId, seatIds });
    return socketService.releaseSeats(scheduleId, seatIds);
  }, [socketConnected]);

  const joinSchedule = useCallback((scheduleId: number) => {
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
  }, [socketConnected]);

  const setupSeatListeners = useCallback((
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
    console.log("🎯 Setting up seat listeners");
    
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
      console.log("🧹 Cleaning up seat listeners");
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
  }, []);

  const reconnect = useCallback(() => {
    console.log("🔄 Manual reconnection requested");
    socketService.reconnectWithToken();
  }, []);

  const getConnectionInfo = useCallback(() => {
    return socketService.testConnection();
  }, []);

  return {
    socketConnected,
    isInitializing,
    holdSeats,
    releaseSeats,
    joinSchedule,
    setupSeatListeners,
    reconnect,
    getConnectionInfo,
  };
}
