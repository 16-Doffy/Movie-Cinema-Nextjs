import { io, Socket } from "socket.io-client";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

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
  private connectionAttempts = 0;
  private maxConnectionAttempts = 3;
  private isConnecting = false;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private eventListeners: Map<string, ((...args: any[]) => void)[]> = new Map();

  connect() {
    if (this.socket && this.isConnected) {
      return this.socket;
    }

    if (this.isConnecting) {
      console.log("Socket connection already in progress...");
      return this.socket;
    }

    this.isConnecting = true;

    // Get the backend URL from environment or use default
    const socketUrl = "https://benestjs-production-shu.up.railway.app";

    // Get JWT token from cookies (standardized authentication)
    const token = Cookies.get("accessToken");

    // Check if token exists
    if (!token) {
      console.warn("No access token found, socket connection may fail");
      this.isConnecting = false;
      return null;
    }

    try {
      this.socket = io(socketUrl, {
        transports: ["websocket", "polling"],
        autoConnect: true,
        timeout: 10000, // Reduced timeout to 10s
        forceNew: true,
        withCredentials: false,
        upgrade: true,
        rememberUpgrade: false,
        query: {
          token: token,
        },
        // Add retry configuration
        reconnection: true,
        reconnectionAttempts: 3,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
      });

      // Setup event listeners
      this.setupEventListeners();

      this.isConnecting = false;
      return this.socket;
    } catch (error) {
      console.error("Failed to create socket connection:", error);
      this.isConnecting = false;
      return null;
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      console.log("✅ Socket connected successfully");
      this.isConnected = true;
      this.connectionAttempts = 0;
      this.clearReconnectTimeout();

      // Emit custom event for UI components to listen to
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("socketConnected", { detail: { connected: true } })
        );
      }
    });

    this.socket.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected:", reason);
      this.isConnected = false;

      // Emit custom event for UI components to listen to
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("socketConnected", { detail: { connected: false } })
        );
      }

      // Don't show toast for normal disconnections
      if (reason === "io server disconnect") {
        // Server disconnected us, try to reconnect
        this.socket?.connect();
      }
    });

    this.socket.on("error", (error) => {
      console.error("Socket error:", error);
      // Only show toast for critical errors, not connection issues
      if (error.message && !error.message.includes("connection")) {
        toast.error(`Socket error: ${error.message}`);
      }
    });

    this.socket.on("connect_error", (error) => {
      this.connectionAttempts++;
      console.error("Socket connection error:", error.message);
      
      this.isConnected = false;

      // Don't show toast for every connection attempt
      if (this.connectionAttempts >= this.maxConnectionAttempts) {
        toast.error("Không thể kết nối đến server. Vui lòng thử lại sau.");
        return;
      }

      // If authentication error, try to reconnect with fresh token
      if (
        error.message?.includes("Authentication") ||
        error.message?.includes("token") ||
        error.message?.includes("unauthorized")
      ) {
        console.log("Token authentication failed, attempting reconnection...");
        
        this.scheduleReconnect(2000);
      } else {
        // For other connection errors, try to reconnect
        console.log(`Connection attempt ${this.connectionAttempts}/${this.maxConnectionAttempts}`);
        this.scheduleReconnect(1000);
      }
    });

    this.socket.on("reconnect", (attemptNumber) => {
      console.log("✅ Socket reconnected after", attemptNumber, "attempts");
      this.isConnected = true;
      this.connectionAttempts = 0;
      this.clearReconnectTimeout();
    });

    this.socket.on("reconnect_attempt", (attemptNumber) => {
      console.log("🔄 Socket reconnection attempt:", attemptNumber);
    });

    this.socket.on("reconnect_error", (error) => {
      console.error("Socket reconnection error:", error.message);
      // Don't show toast for reconnection errors
    });

    this.socket.on("reconnect_failed", () => {
      console.error("Socket reconnection failed after all attempts");
      toast.error("Không thể kết nối đến server. Vui lòng tải lại trang.");
    });
  }

  private scheduleReconnect(delay: number) {
    this.clearReconnectTimeout();
    this.reconnectTimeout = setTimeout(() => {
      this.reconnectWithToken();
    }, delay);
  }

  private clearReconnectTimeout() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }

  disconnect() {
    if (this.socket) {
      console.log("Disconnecting socket...");
      this.clearReconnectTimeout();
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.joinedSchedules.clear();
      this.connectionAttempts = 0;
      this.isConnecting = false;
      this.clearAllEventListeners();
    }
  }

  // Force reconnect with fresh token
  reconnectWithToken() {
    console.log("Attempting to reconnect with fresh token...");
    this.disconnect();
    setTimeout(() => {
      this.connect();
    }, 1000);
  }

  // Join a schedule room (required before holding seats)
  joinSchedule(scheduleId: number) {
    if (!this.socket || !this.isConnected) {
      console.warn("Socket not connected - cannot join schedule");
      return false;
    }

    if (this.joinedSchedules.has(scheduleId)) {
      return true;
    }

    console.log("Joining schedule room:", scheduleId);
    this.socket.emit("join_schedule", { schedule_id: scheduleId });
    this.joinedSchedules.add(scheduleId);
    return true;
  }

  // Hold seats - matches backend HoldSeatType interface
  holdSeats(scheduleId: number, seatIds: string[], userId?: string) {
    if (!this.socket || !this.isConnected) {
      console.warn("Socket not connected - cannot hold seats");
      return false;
    }

    // Auto-join schedule if not already joined
    if (!this.joinedSchedules.has(scheduleId)) {
      this.joinSchedule(scheduleId);
    }

    const holdData: any = {
      seatIds: seatIds,
      schedule_id: scheduleId,
    };
    if (userId) holdData.userId = userId;

    console.log("Holding seats:", holdData);
    // Backend expects 'client_hold_seat' event with HoldSeatType data
    this.socket.emit("client_hold_seat", holdData);

    return true;
  }

  // Cancel held seats - matches backend HoldSeatType interface
  releaseSeats(scheduleId: number, seatIds: string[], userId?: string) {
    if (!this.socket || !this.isConnected) {
      console.warn("Socket not connected - cannot release seats");
      return false;
    }

    const releaseData: any = {
      seatIds: seatIds,
      schedule_id: scheduleId,
    };
    if (userId) releaseData.userId = userId;

    console.log("Releasing seats:", releaseData);
    // Backend expects 'client_cancel_hold_seat' event with HoldSeatType data
    this.socket.emit("client_cancel_hold_seat", releaseData);

    return true;
  }

  // Note: Book/Cancel book operations are handled by the order service, not socket events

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
    this.addEventListener("seat_hold_update", callback);
    this.socket.on("seat_hold_update", (data) => {
      console.log("Seat hold update received:", data);
      callback(data);
    });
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
    this.addEventListener("seat_cancel_hold_update", callback);
    this.socket.on("seat_cancel_hold_update", (data) => {
      console.log("Seat cancel hold update received:", data);
      callback(data);
    });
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
    this.addEventListener("seat_booked_update", callback);
    this.socket.on("seat_booked_update", (data) => {
      console.log("Seat booked update received:", data);
      callback(data);
    });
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
    this.addEventListener("seat_cancel_book_update", callback);
    this.socket.on("seat_cancel_book_update", (data) => {
      console.log("Seat cancel book update received:", data);
      callback(data);
    });
  }

  // Listen for seat cancel book updates from cron job (order expiration)
  onSeatCancelBookUpdateCron(
    callback: (data: {
      seatIds: string[];
      schedule_id: number;
      status: number; // SeatStatus.NOT_YET
    }) => void
  ) {
    if (!this.socket) return;
    this.addEventListener("seat_cancel_book_update_cron", callback);
    this.socket.on("seat_cancel_book_update_cron", (data) => {
      console.log("Seat cancel book update from cron received:", data);
      callback(data);
    });
  }

  // Listen for join room confirmation
  onJoinedRoom(
    callback: (data: {
      room: string; // "schedule-{id}"
    }) => void
  ) {
    if (!this.socket) return;
    this.addEventListener("joined_room", callback);
    this.socket.on("joined_room", (data) => {
      console.log("Joined room:", data);
      callback(data);
    });
  }

  // Listen for errors
  onError(callback: (data: { msg: string }) => void) {
    if (!this.socket) return;
    this.addEventListener("error", callback);
    this.socket.on("error", callback);
  }

  // Listen for error messages from backend
  onErrorMessage(callback: (data: { msg: string }) => void) {
    if (!this.socket) return;
    this.addEventListener("error_message", callback);
    this.socket.on("error_message", callback);
  }

  // Helper method to track event listeners
  private addEventListener(event: string, callback: (...args: any[]) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  // Remove event listeners
  off(event: string, callback?: (...args: any[]) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
      
      // Remove from tracked listeners
      if (callback && this.eventListeners.has(event)) {
        const listeners = this.eventListeners.get(event)!;
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    }
  }

  // Remove all listeners for cleanup
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
    this.clearAllEventListeners();
  }

  private clearAllEventListeners() {
    this.eventListeners.clear();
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
      connectionAttempts: this.connectionAttempts,
      isConnecting: this.isConnecting,
    };
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;
