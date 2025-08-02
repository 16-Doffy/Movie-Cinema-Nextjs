import {
  seatsApi,
  SeatType,
  Seat,
  ScheduleSeat,
  CreateSeatTypeDto,
  UpdateSeatTypeDto,
  CreateSeatDto,
  UpdateSeatDto,
  BulkCreateSeatDto,
} from "../../src/api/modules/seats";

// Mock các dependencies
jest.mock("../../src/api/utils", () => ({
  buildUrl: jest.fn(),
  fetcher: jest.fn(),
  handleApiError: jest.fn(() => undefined),
}));

import { buildUrl, fetcher, handleApiError } from "../../src/api/utils";

const mockBuildUrl = buildUrl as jest.Mock;
const mockFetcher = fetcher as jest.Mock;
const mockHandleApiError = handleApiError as unknown as jest.Mock;

describe("Seats API Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockBuildUrl as jest.Mock).mockImplementation(
      (endpoint: string) => `https://mock-api.test${endpoint}`
    );
  });

  // Mock data cho testing
  const mockSeatType: SeatType = {
    id: 1,
    seat_type_name: "Standard",
    seat_type_price: "50000",
    is_deleted: false,
  };

  const mockSeat: Seat = {
    id: "seat-1",
    seat_row: "A",
    seat_column: "1",
    seatType: mockSeatType,
    cinema_room_id: 1,
    is_deleted: false,
  };

  const mockScheduleSeat: ScheduleSeat = {
    id: "schedule-seat-1",
    status: 1, // available
    seat: mockSeat,
    schedule: { id: 1, movie_id: 1, start_time: "2024-01-01T10:00:00Z" },
  };

  describe("getScheduleSeats - Lấy danh sách ghế cho lịch chiếu", () => {
    it("should fetch schedule seats successfully", async () => {
      const mockResponse = [mockScheduleSeat];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getScheduleSeats(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/scheduleseat/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/scheduleseat/1"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle empty schedule seats", async () => {
      mockFetcher.mockResolvedValue([]);

      const result = await seatsApi.getScheduleSeats(1);

      expect(result).toEqual([]);
    });

    it("should handle API error for invalid schedule ID", async () => {
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getScheduleSeats(999)).rejects.toThrow(
        "Schedule not found"
      );
      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });

    it("should handle network timeout", async () => {
      const error = new Error("Request timeout");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getScheduleSeats(1)).rejects.toThrow(
        "Request timeout"
      );
    });

    it("should handle server error 500", async () => {
      const error = new Error("Internal server error");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getScheduleSeats(1)).rejects.toThrow(
        "Internal server error"
      );
    });
  });

  describe("getSeatTypes - Lấy danh sách loại ghế", () => {
    it("should fetch seat types successfully", async () => {
      const mockResponse = [mockSeatType];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getSeatTypes();

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat-types");
      expect(result).toEqual(mockResponse);
    });

    it("should handle multiple seat types", async () => {
      const mockResponse = [
        {
          ...mockSeatType,
          id: 1,
          seat_type_name: "Standard",
          seat_type_price: "50000",
        },
        {
          ...mockSeatType,
          id: 2,
          seat_type_name: "VIP",
          seat_type_price: "80000",
        },
        {
          ...mockSeatType,
          id: 3,
          seat_type_name: "Couple",
          seat_type_price: "120000",
        },
      ];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getSeatTypes();

      expect(result).toHaveLength(3);
      expect(result[0].seat_type_name).toBe("Standard");
      expect(result[1].seat_type_name).toBe("VIP");
      expect(result[2].seat_type_name).toBe("Couple");
    });

    it("should handle empty seat types", async () => {
      mockFetcher.mockResolvedValue([]);

      const result = await seatsApi.getSeatTypes();

      expect(result).toEqual([]);
    });

    it("should handle API error", async () => {
      const error = new Error("Failed to fetch seat types");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getSeatTypes()).rejects.toThrow(
        "Failed to fetch seat types"
      );
    });
  });

  describe("getSeatTypeById - Lấy thông tin loại ghế theo ID", () => {
    it("should fetch seat type by ID successfully", async () => {
      mockFetcher.mockResolvedValue(mockSeatType);

      const result = await seatsApi.getSeatTypeById("1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat-types/1");
      expect(result).toEqual(mockSeatType);
    });

    it("should handle seat type not found", async () => {
      const error = new Error("Seat type not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getSeatTypeById("999")).rejects.toThrow(
        "Seat type not found"
      );
    });

    it("should handle invalid ID format", async () => {
      const error = new Error("Invalid ID format");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getSeatTypeById("invalid")).rejects.toThrow(
        "Invalid ID format"
      );
    });
  });

  describe("getSeatsByRoom - Lấy danh sách ghế theo phòng chiếu", () => {
    it("should fetch seats by room successfully", async () => {
      const mockResponse = [mockSeat];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getSeatsByRoom("1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/room/1");
      expect(result).toEqual(mockResponse);
    });

    it("should handle room with many seats", async () => {
      const mockResponse = Array.from({ length: 50 }, (_, i) => ({
        ...mockSeat,
        id: `seat-${i + 1}`,
        seat_row: String.fromCharCode(65 + Math.floor(i / 10)), // A, B, C, ...
        seat_column: String((i % 10) + 1),
      }));
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getSeatsByRoom("1");

      expect(result).toHaveLength(50);
      expect(result[0].seat_row).toBe("A");
      expect(result[0].seat_column).toBe("1");
      expect(result[49].seat_row).toBe("E");
      expect(result[49].seat_column).toBe("10");
    });

    it("should handle empty room", async () => {
      mockFetcher.mockResolvedValue([]);

      const result = await seatsApi.getSeatsByRoom("1");

      expect(result).toEqual([]);
    });

    it("should handle room not found", async () => {
      const error = new Error("Room not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getSeatsByRoom("999")).rejects.toThrow(
        "Room not found"
      );
    });
  });

  describe("getAllSeats - Lấy tất cả ghế", () => {
    it("should fetch all seats successfully", async () => {
      const mockResponse = [mockSeat];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getAllSeats();

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat");
      expect(result).toEqual(mockResponse);
    });

    it("should handle large number of seats", async () => {
      const mockResponse = Array.from({ length: 1000 }, (_, i) => ({
        ...mockSeat,
        id: `seat-${i + 1}`,
      }));
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await seatsApi.getAllSeats();

      expect(result).toHaveLength(1000);
    });

    it("should handle API error", async () => {
      const error = new Error("Failed to fetch seats");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getAllSeats()).rejects.toThrow(
        "Failed to fetch seats"
      );
    });
  });

  describe("getSeatById - Lấy thông tin ghế theo ID", () => {
    it("should fetch seat by ID successfully", async () => {
      mockFetcher.mockResolvedValue(mockSeat);

      const result = await seatsApi.getSeatById("seat-1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/seat-1");
      expect(result).toEqual(mockSeat);
    });

    it("should handle seat not found", async () => {
      const error = new Error("Seat not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.getSeatById("invalid-seat")).rejects.toThrow(
        "Seat not found"
      );
    });

    it("should handle deleted seat", async () => {
      const deletedSeat = { ...mockSeat, is_deleted: true };
      mockFetcher.mockResolvedValue(deletedSeat);

      const result = await seatsApi.getSeatById("seat-1");

      expect(result.is_deleted).toBe(true);
    });
  });

  describe("createSeatType - Tạo loại ghế mới (Admin)", () => {
    it("should create seat type successfully", async () => {
      const createData: CreateSeatTypeDto = {
        seat_type_name: "Premium",
        seat_type_price: "100000",
      };
      const createdSeatType = { ...mockSeatType, ...createData, id: 2 };
      mockFetcher.mockResolvedValue(createdSeatType);

      const result = await seatsApi.createSeatType(createData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat-types");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat-types",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        }
      );
      expect(result).toEqual(createdSeatType);
    });

    it("should handle validation error for empty name", async () => {
      const createData: CreateSeatTypeDto = {
        seat_type_name: "",
        seat_type_price: "100000",
      };
      const error = new Error("Seat type name is required");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeatType(createData)).rejects.toThrow(
        "Seat type name is required"
      );
    });

    it("should handle validation error for invalid price", async () => {
      const createData: CreateSeatTypeDto = {
        seat_type_name: "Premium",
        seat_type_price: "-100",
      };
      const error = new Error("Price must be positive");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeatType(createData)).rejects.toThrow(
        "Price must be positive"
      );
    });

    it("should handle duplicate seat type name", async () => {
      const createData: CreateSeatTypeDto = {
        seat_type_name: "Standard",
        seat_type_price: "50000",
      };
      const error = new Error("Seat type name already exists");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeatType(createData)).rejects.toThrow(
        "Seat type name already exists"
      );
    });
  });

  describe("updateSeatType - Cập nhật loại ghế (Admin)", () => {
    it("should update seat type successfully", async () => {
      const updateData: UpdateSeatTypeDto = {
        seat_type_price: "60000",
      };
      const updatedSeatType = { ...mockSeatType, seat_type_price: "60000" };
      mockFetcher.mockResolvedValue(updatedSeatType);

      const result = await seatsApi.updateSeatType("1", updateData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat-types/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat-types/1",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        }
      );
      expect(result).toEqual(updatedSeatType);
    });

    it("should handle seat type not found for update", async () => {
      const updateData: UpdateSeatTypeDto = { seat_type_price: "60000" };
      const error = new Error("Seat type not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.updateSeatType("999", updateData)).rejects.toThrow(
        "Seat type not found"
      );
    });

    it("should handle partial update", async () => {
      const updateData: UpdateSeatTypeDto = {
        seat_type_name: "Premium Standard",
      };
      const updatedSeatType = {
        ...mockSeatType,
        seat_type_name: "Premium Standard",
      };
      mockFetcher.mockResolvedValue(updatedSeatType);

      const result = await seatsApi.updateSeatType("1", updateData);

      expect(result.seat_type_name).toBe("Premium Standard");
    });
  });

  describe("deleteSeatType - Xóa loại ghế (Admin)", () => {
    it("should delete seat type successfully", async () => {
      const deleteResponse = { message: "Seat type deleted successfully" };
      mockFetcher.mockResolvedValue(deleteResponse);

      const result = await seatsApi.deleteSeatType("1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat-types/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat-types/1",
        {
          method: "DELETE",
        }
      );
      expect(result).toEqual(deleteResponse);
    });

    it("should handle seat type not found for deletion", async () => {
      const error = new Error("Seat type not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.deleteSeatType("999")).rejects.toThrow(
        "Seat type not found"
      );
    });

    it("should handle seat type in use", async () => {
      const error = new Error("Cannot delete seat type that is in use");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.deleteSeatType("1")).rejects.toThrow(
        "Cannot delete seat type that is in use"
      );
    });
  });

  describe("createSeat - Tạo ghế mới (Admin)", () => {
    it("should create seat successfully", async () => {
      const createData: CreateSeatDto = {
        seat_row: "A",
        seat_column: "1",
        cinema_room_id: 1,
        seat_type_id: 1,
      };
      const createdSeat = { ...mockSeat, ...createData };
      mockFetcher.mockResolvedValue(createdSeat);

      const result = await seatsApi.createSeat(createData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat");
      expect(mockFetcher).toHaveBeenCalledWith("https://mock-api.test/seat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createData),
      });
      expect(result).toEqual(createdSeat);
    });

    it("should handle validation error for invalid room", async () => {
      const createData: CreateSeatDto = {
        seat_row: "A",
        seat_column: "1",
        cinema_room_id: 999,
        seat_type_id: 1,
      };
      const error = new Error("Cinema room not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeat(createData)).rejects.toThrow(
        "Cinema room not found"
      );
    });

    it("should handle duplicate seat position", async () => {
      const createData: CreateSeatDto = {
        seat_row: "A",
        seat_column: "1",
        cinema_room_id: 1,
        seat_type_id: 1,
      };
      const error = new Error("Seat position already exists in this room");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeat(createData)).rejects.toThrow(
        "Seat position already exists in this room"
      );
    });
  });

  describe("createSeatsBulk - Tạo nhiều ghế cùng lúc (Admin)", () => {
    it("should create seats in bulk successfully", async () => {
      const bulkData: BulkCreateSeatDto = {
        seat_column: 10,
        sections: [
          { seat_type_id: 1, seat_rows: 5 },
          { seat_type_id: 2, seat_rows: 3 },
        ],
        cinema_room_id: "1",
      };
      const createdSeats = Array.from({ length: 8 }, (_, i) => ({
        ...mockSeat,
        id: `seat-${i + 1}`,
        seat_row: String.fromCharCode(65 + i),
        seat_column: "1",
      }));
      mockFetcher.mockResolvedValue(createdSeats);

      const result = await seatsApi.createSeatsBulk(bulkData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/bulk");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat/bulk",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bulkData),
        }
      );
      expect(result).toHaveLength(8);
    });

    it("should handle bulk creation with specific seat IDs", async () => {
      const bulkData: BulkCreateSeatDto = {
        seat_column: 10,
        sections: [
          { seat_type_id: 1, seat_ids: ["seat-1", "seat-2", "seat-3"] },
        ],
        cinema_room_id: "1",
      };
      const createdSeats = [
        { ...mockSeat, id: "seat-1" },
        { ...mockSeat, id: "seat-2" },
        { ...mockSeat, id: "seat-3" },
      ];
      mockFetcher.mockResolvedValue(createdSeats);

      const result = await seatsApi.createSeatsBulk(bulkData);

      expect(result).toHaveLength(3);
    });

    it("should handle validation error for bulk creation", async () => {
      const bulkData: BulkCreateSeatDto = {
        seat_column: 0,
        sections: [],
        cinema_room_id: "1",
      };
      const error = new Error("Invalid seat column number");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.createSeatsBulk(bulkData)).rejects.toThrow(
        "Invalid seat column number"
      );
    });
  });

  describe("updateSeat - Cập nhật ghế (Admin)", () => {
    it("should update seat successfully", async () => {
      const updateData: UpdateSeatDto = {
        seat_type_id: 2,
      };
      const updatedSeat = { ...mockSeat, seat_type_id: 2 };
      mockFetcher.mockResolvedValue(updatedSeat);

      const result = await seatsApi.updateSeat("seat-1", updateData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/seat-1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat/seat-1",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        }
      );
      expect(result).toEqual(updatedSeat);
    });

    it("should handle seat not found for update", async () => {
      const updateData: UpdateSeatDto = { seat_type_id: 2 };
      const error = new Error("Seat not found");
      mockFetcher.mockRejectedValue(error);

      await expect(
        seatsApi.updateSeat("invalid-seat", updateData)
      ).rejects.toThrow("Seat not found");
    });

    it("should handle partial update", async () => {
      const updateData: UpdateSeatDto = { seat_row: "B" };
      const updatedSeat = { ...mockSeat, seat_row: "B" };
      mockFetcher.mockResolvedValue(updatedSeat);

      const result = await seatsApi.updateSeat("seat-1", updateData);

      expect(result.seat_row).toBe("B");
    });
  });

  describe("updateSeatStatus - Cập nhật trạng thái ghế (Admin)", () => {
    it("should update seat status successfully", async () => {
      const statusResponse = { message: "Seat status updated successfully" };
      mockFetcher.mockResolvedValue(statusResponse);

      const result = await seatsApi.updateSeatStatus("seat-1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/seat-1/status");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat/seat-1/status",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      expect(result).toEqual(statusResponse);
    });

    it("should handle seat not found for status update", async () => {
      const error = new Error("Seat not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.updateSeatStatus("invalid-seat")).rejects.toThrow(
        "Seat not found"
      );
    });
  });

  describe("deleteSeat - Xóa ghế (Admin)", () => {
    it("should delete seat successfully", async () => {
      const deleteResponse = { message: "Seat deleted successfully" };
      mockFetcher.mockResolvedValue(deleteResponse);

      const result = await seatsApi.deleteSeat("seat-1");

      expect(mockBuildUrl).toHaveBeenCalledWith("/seat/seat-1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/seat/seat-1",
        {
          method: "PATCH",
        }
      );
      expect(result).toEqual(deleteResponse);
    });

    it("should handle seat not found for deletion", async () => {
      const error = new Error("Seat not found");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.deleteSeat("invalid-seat")).rejects.toThrow(
        "Seat not found"
      );
    });

    it("should handle seat in use", async () => {
      const error = new Error("Cannot delete seat that is currently occupied");
      mockFetcher.mockRejectedValue(error);

      await expect(seatsApi.deleteSeat("seat-1")).rejects.toThrow(
        "Cannot delete seat that is currently occupied"
      );
    });
  });

  describe("Edge Cases và Error Scenarios", () => {
    it("should handle special characters in seat row", async () => {
      const specialSeat = { ...mockSeat, seat_row: "A1", seat_column: "1" };
      mockFetcher.mockResolvedValue(specialSeat);

      const result = await seatsApi.getSeatById("seat-1");

      expect(result.seat_row).toBe("A1");
    });

    it("should handle very long seat type name", async () => {
      const longNameSeatType = {
        ...mockSeatType,
        seat_type_name:
          "Very Long Premium VIP Seat Type Name With Special Features",
        seat_type_price: "150000",
      };
      mockFetcher.mockResolvedValue(longNameSeatType);

      const result = await seatsApi.getSeatTypeById("1");

      expect(result.seat_type_name.length).toBeGreaterThan(20);
    });

    it("should handle emoji in seat type name", async () => {
      const emojiSeatType = {
        ...mockSeatType,
        seat_type_name: "VIP 🎬 Premium",
        seat_type_price: "100000",
      };
      mockFetcher.mockResolvedValue(emojiSeatType);

      const result = await seatsApi.getSeatTypeById("1");

      expect(result.seat_type_name).toContain("🎬");
    });

    it("should handle HTML entities in seat type name", async () => {
      const htmlSeatType = {
        ...mockSeatType,
        seat_type_name: "Premium & VIP Seats",
        seat_type_price: "120000",
      };
      mockFetcher.mockResolvedValue(htmlSeatType);

      const result = await seatsApi.getSeatTypeById("1");

      expect(result.seat_type_name).toContain("&");
    });

    it("should handle different date formats in schedule", async () => {
      const scheduleSeatWithDate = {
        ...mockScheduleSeat,
        schedule: {
          id: 1,
          movie_id: 1,
          start_time: "2024-12-31T23:59:59.999Z",
        },
      };
      mockFetcher.mockResolvedValue([scheduleSeatWithDate]);

      const result = await seatsApi.getScheduleSeats(1);

      expect(result[0].schedule.start_time).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/
      );
    });

    it("should handle null values in optional fields", async () => {
      const seatWithNulls = {
        ...mockSeat,
        seatType: undefined,
        cinema_room_id: undefined,
        is_deleted: undefined,
      };
      mockFetcher.mockResolvedValue(seatWithNulls);

      const result = await seatsApi.getSeatById("seat-1");

      expect(result.seatType).toBeUndefined();
      expect(result.cinema_room_id).toBeUndefined();
      expect(result.is_deleted).toBeUndefined();
    });

    it("should handle very high IDs", async () => {
      const highIdSeat = { ...mockSeat, id: "seat-999999999" };
      mockFetcher.mockResolvedValue(highIdSeat);

      const result = await seatsApi.getSeatById("seat-999999999");

      expect(result.id).toBe("seat-999999999");
    });
  });
});
