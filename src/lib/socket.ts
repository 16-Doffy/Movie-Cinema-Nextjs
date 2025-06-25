import { io, Socket } from "socket.io-client";
import Cookies from "js-cookie";

// Backend SeatStatus enum - must match exactly
export enum SeatStatus {
  NOT_YET = 1,
  HELD = 2,
  BOOKED = 3,
}

class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private joinedSchedules: Set<number> = new Set();

  connect() {
    if (this.socket) {
      return this.socket;
    }

    // Get the backend URL from environment or use default
    const socketUrl = "https://benestjs-production.up.railway.app";

    // Get JWT token from cookies (standardized authentication)
    const token = Cookies.get("accessToken");

    this.socket = io(socketUrl, {
      transports: ["websocket", "polling"],
      autoConnect: true,
      timeout: 10000,
      forceNew: true,
      withCredentials: false,
      upgrade: true,
      rememberUpgrade: false,
      query: {
        token: token || "", // Backend requires JWT token via query parameter
      },
    });

    // Setup event listeners
    this.setupEventListeners();

    return this.socket;
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      this.isConnected = true;

      // Emit custom event for UI components to listen to
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("socketConnected", { detail: { connected: true } })
        );
      }
    });

    this.socket.on("disconnect", (reason) => {
      this.isConnected = false;

      // Emit custom event for UI components to listen to
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("socketConnected", { detail: { connected: false } })
        );
      }
    });

    this.socket.on("error", (error) => {
      console.error("❌ Socket error:", error);
    });

    this.socket.on("connect_error", (error) => {
      console.error("❌ Socket connection failed:", error.message);
      this.isConnected = false;
    });

    this.socket.on("reconnect", (attemptNumber) => {
      this.isConnected = true;
    });

    this.socket.on("reconnect_attempt", (attemptNumber) => {
      // Silent reconnection attempts
    });

    this.socket.on("reconnect_error", (error) => {
      console.error("❌ Reconnection failed:", error.message);
    });

    // Listen for backend events (for debugging)
    this.socket.onAny((eventName, ...args) => {
      // Silent event listening
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.joinedSchedules.clear();
    }
  }

  // Force reconnect with fresh token
  reconnectWithToken() {
    this.disconnect();
    setTimeout(() => {
      this.connect();
    }, 1000);
  }

  // Join a schedule room (required before holding seats)
  joinSchedule(scheduleId: number) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot join schedule");
      return false;
    }

    if (this.joinedSchedules.has(scheduleId)) {
      return true;
    }

    this.socket.emit("join_schedule", { schedule_id: scheduleId });
    this.joinedSchedules.add(scheduleId);
    return true;
  }

  // Hold seats - matches backend HoldSeatType interface
  holdSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot hold seats");
      return false;
    }

    // Auto-join schedule if not already joined
    if (!this.joinedSchedules.has(scheduleId)) {
      this.joinSchedule(scheduleId);
    }

    // Backend expects 'hold_seat' event with HoldSeatType data
    this.socket.emit("hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    return true;
  }

  // Cancel held seats - matches backend HoldSeatType interface
  releaseSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot release seats");
      return false;
    }

    // Backend expects 'cancel_hold_seat' event with HoldSeatType data
    this.socket.emit("cancel_hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    return true;
  }

  // Book seats (finalize booking) - matches backend HoldSeatType interface
  bookSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot book seats");
      return false;
    }

    // Backend expects 'book_seat' event with HoldSeatType data
    this.socket.emit("book_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    return true;
  }

  // Cancel booked seats - matches backend HoldSeatType interface
  cancelBookedSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot cancel booking");
      return false;
    }

    // Backend expects 'cancel_book_seat' event with HoldSeatType data
    this.socket.emit("cancel_book_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    return true;
  }

  // Event Listeners - Matching backend response events

  // Listen for seat hold updates
  onSeatHoldUpdate(
    callback: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number; // SeatStatus.HELD
    }) => void
  ) {
    if (!this.socket) return;
    this.socket.on("seat_hold_update", callback);
  }

  // Listen for seat cancel hold updates
  onSeatCancelHoldUpdate(
    callback: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number; // SeatStatus.NOT_YET
    }) => void
  ) {
    if (!this.socket) return;
    this.socket.on("seat_cancel_hold_update", callback);
  }

  // Listen for seat booked updates
  onSeatBookedUpdate(
    callback: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number; // SeatStatus.BOOKED
    }) => void
  ) {
    if (!this.socket) return;
    this.socket.on("seat_booked_update", callback);
  }

  // Listen for seat cancel book updates
  onSeatCancelBookUpdate(
    callback: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number; // SeatStatus.NOT_YET
    }) => void
  ) {
    if (!this.socket) return;
    this.socket.on("seat_cancel_book_update", callback);
  }

  // Listen for join room confirmation
  onJoinedRoom(
    callback: (data: {
      room: string; // "schedule-{id}"
    }) => void
  ) {
    if (!this.socket) return;
    this.socket.on("joined_room", callback);
  }

  // Listen for errors
  onError(callback: (data: { msg: string }) => void) {
    if (!this.socket) return;
    this.socket.on("error", callback);
  }

  // Remove event listeners
  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  // Remove all listeners for cleanup
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  // Getters
  getConnectionStatus() {
    const socketConnected = this.socket?.connected || false;
    if (socketConnected !== this.isConnected) {
      this.isConnected = socketConnected;
    }
    return this.isConnected;
  }

  getSocketId() {
    return this.socket?.id || null;
  }

  getJoinedSchedules() {
    return Array.from(this.joinedSchedules);
  }

  // Debug/Testing methods
  testConnection() {
    const token = Cookies.get("accessToken");

    return {
      socketExists: !!this.socket,
      socketConnected: this.socket?.connected || false,
      isConnectedFlag: this.isConnected,
      socketId: this.socket?.id,
      tokenAvailable: !!token,
      tokenLength: token?.length || 0,
      joinedSchedules: Array.from(this.joinedSchedules),
    };
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;
