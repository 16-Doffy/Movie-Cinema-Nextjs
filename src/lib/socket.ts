import { io, Socket } from "socket.io-client";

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
      console.log("🔄 Socket already exists, returning existing connection");
      return this.socket;
    }

    // Get the backend URL from environment or use default
    const socketUrl = "http://localhost:3001";

    // Get JWT token from sessionStorage
    const token = sessionStorage.getItem("access_token");

    console.log("🚀 Attempting to connect to Socket.IO server...");
    console.log("🔗 URL:", socketUrl);
    console.log("🔑 Token available:", !!token);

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
      console.log("🟢 Socket connected successfully!");
      console.log("📡 Socket ID:", this.socket?.id);
      this.isConnected = true;
      
      // Emit custom event for UI components to listen to
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('socketConnected', { detail: { connected: true } }));
      }
    });

    this.socket.on("disconnect", (reason) => {
      console.log("🔴 Socket disconnected. Reason:", reason);
      this.isConnected = false;
      
      // Emit custom event for UI components to listen to
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('socketConnected', { detail: { connected: false } }));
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
      console.log("🔄 Socket reconnected after", attemptNumber, "attempts");
      this.isConnected = true;
    });

    this.socket.on("reconnect_attempt", (attemptNumber) => {
      console.log("🔄 Reconnection attempt #", attemptNumber);
    });

    this.socket.on("reconnect_error", (error) => {
      console.error("❌ Reconnection failed:", error.message);
    });

    // Listen for backend events (for debugging)
    this.socket.onAny((eventName, ...args) => {
      console.log(`📥 Backend event: "${eventName}"`, args);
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
    console.log("🔄 Forcing reconnect with fresh token...");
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
      console.log("ℹ️ Already joined schedule:", scheduleId);
      return true;
    }

    console.log("🚪 Joining schedule room:", scheduleId);
    this.socket.emit("join_schedule", { schedule_id: scheduleId });
    this.joinedSchedules.add(scheduleId);
    console.log("✅ Join schedule event emitted");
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
      console.log("🚪 Auto-joining schedule before holding seats");
      this.joinSchedule(scheduleId);
    }

    console.log("🔒 Holding seats:", { scheduleId, seatIds });

    // Backend expects 'hold_seat' event with HoldSeatType data
    this.socket.emit("hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    console.log("✅ Hold seat event emitted");
    return true;
  }

  // Cancel held seats - matches backend HoldSeatType interface
  releaseSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot release seats");
      return false;
    }

    console.log("🔓 Releasing seats:", { scheduleId, seatIds });
    
    // Backend expects 'cancel_hold_seat' event with HoldSeatType data
    this.socket.emit("cancel_hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    console.log("✅ Release seats event emitted");
    return true;
  }

  // Book seats (finalize booking) - matches backend HoldSeatType interface
  bookSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot book seats");
      return false;
    }

    console.log("🎫 Booking seats:", { scheduleId, seatIds });
    
    // Backend expects 'book_seat' event with HoldSeatType data
    this.socket.emit("book_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    console.log("✅ Book seats event emitted");
    return true;
  }

  // Cancel booked seats - matches backend HoldSeatType interface
  cancelBookedSeats(scheduleId: number, seatIds: string[]) {
    if (!this.socket || !this.isConnected) {
      console.error("❌ Socket not connected - cannot cancel booking");
      return false;
    }

    console.log("❌ Canceling booked seats:", { scheduleId, seatIds });
    
    // Backend expects 'cancel_book_seat' event with HoldSeatType data
    this.socket.emit("cancel_book_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });

    console.log("✅ Cancel book seats event emitted");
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
  onError(
    callback: (data: {
      msg: string;
    }) => void
  ) {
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
      console.log("🔄 Connection status mismatch - updating...");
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
    const token = sessionStorage.getItem("access_token");

    console.log("🧪 Testing Socket.IO connection...");
    console.log("📊 Socket exists:", !!this.socket);
    console.log("📊 Socket.connected:", this.socket?.connected);
    console.log("📊 isConnected flag:", this.isConnected);
    console.log("📊 Socket ID:", this.socket?.id);
    console.log("🔑 JWT Token available:", !!token);
    console.log("🔑 Token length:", token?.length || 0);
    console.log("🚪 Joined schedules:", Array.from(this.joinedSchedules));

    if (this.socket) {
      console.log("📊 Transport:", this.socket.io.engine?.transport?.name);
      console.log("📊 URL:", this.socket.io.opts?.hostname + ":" + this.socket.io.opts?.port);
      console.log("📊 Query params:", this.socket.io.opts?.query);
    }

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

  // Test specific backend events
  testHoldSeats(scheduleId?: number, seatIds?: string[]) {
    // Use defaults if not provided
    const testScheduleId = scheduleId || 5;
    const testSeatIds = seatIds || ["A2", "A3"];
    
    console.log("🧪 Testing seat hold with backend-matching data structure:");
    
    const payload = {
      seatIds: testSeatIds,
      schedule_id: testScheduleId,
    };
    
    console.log("📤 Payload:", JSON.stringify(payload));
    
    if (this.holdSeats(testScheduleId, testSeatIds)) {
      console.log("✅ Test hold seats event sent successfully");
    } else {
      console.log("❌ Failed to send test hold seats event");
    }
  }
}

// Export singleton instance
export const socketService = new SocketService();
export default socketService;

