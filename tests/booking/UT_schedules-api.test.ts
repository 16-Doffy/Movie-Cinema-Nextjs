import {
  schedulesApi,
  CreateScheduleDto,
  UpdateScheduleDto,
  ScheduleFilters,
  SchedulePaginationResponse,
} from "../../src/api/modules/schedules";
import { Schedule } from "../../src/api/types";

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

describe("Schedules API Tests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (mockBuildUrl as jest.Mock).mockImplementation(
      (endpoint: string) => `https://mock-api.test${endpoint}`
    );
  });

  // Mock data cho testing
  const mockSchedule: Schedule = {
    id: 1,
    cinema_room_id: 1,
    start_movie_time: new Date("2024-01-01T10:00:00Z"),
    end_movie_time: new Date("2024-01-01T12:00:00Z"),
    is_deleted: false,
    movie: {
      id: 1,
      name: "Avengers: Endgame",
    },
    version: {
      id: 1,
      name: "2D",
    },
  };

  describe("getAllUser - Lấy danh sách lịch chiếu cho user (Pick Movie Time)", () => {
    it("should fetch all schedules for user successfully", async () => {
      const mockResponse = [mockSchedule];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await schedulesApi.getAllUser();

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/user");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/user"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle empty schedules for user", async () => {
      mockFetcher.mockResolvedValue([]);

      const result = await schedulesApi.getAllUser();

      expect(result).toEqual([]);
    });

    it("should handle multiple schedules for user", async () => {
      const mockResponse = [
        { ...mockSchedule, id: 1, start_movie_time: "2024-01-01T10:00:00Z" },
        { ...mockSchedule, id: 2, start_movie_time: "2024-01-01T14:00:00Z" },
        { ...mockSchedule, id: 3, start_movie_time: "2024-01-01T18:00:00Z" },
      ];
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await schedulesApi.getAllUser();

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
      expect(result[2].id).toBe(3);
    });

    it("should handle API error for user schedules", async () => {
      const error = new Error("Failed to fetch schedules");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.getAllUser()).rejects.toThrow(
        "Failed to fetch schedules"
      );
      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });

    it("should handle network timeout for user schedules", async () => {
      const error = new Error("Request timeout");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.getAllUser()).rejects.toThrow(
        "Request timeout"
      );
    });

    it("should handle server error 500 for user schedules", async () => {
      const error = new Error("Internal server error");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.getAllUser()).rejects.toThrow(
        "Internal server error"
      );
    });
  });

  describe("getAll - Lấy danh sách lịch chiếu cho admin với filters", () => {
    it("should fetch schedules with pagination successfully", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = { page: 1, take: 10 };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?page=1&take=10"
      );
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/admin?page=1&take=10",
        {},
        { auth: true }
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle movie name filter", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = { movieName: "Avengers" };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?movieName=Avengers"
      );
      expect(result.data[0].movie.name).toContain("Avengers");
    });

    it("should handle cinema room filter", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = { cinemaRoomName: "Room A" };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?cinemaRoomName=Room+A"
      );
      expect(result.data[0].cinema_room_id).toBe(1);
    });

    it("should handle date range filter", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = {
        scheduleStartTime: "2024-01-01T00:00:00Z",
        scheduleEndTime: "2024-01-01T23:59:59Z",
      };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?scheduleStartTime=2024-01-01T00%3A00%3A00Z&scheduleEndTime=2024-01-01T23%3A59%3A59Z"
      );
    });

    it("should handle version filter", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = { version_id: 1 };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?version_id=1"
      );
      expect(result.data[0].version?.id).toBe(1);
    });

    it("should handle sorting", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = {
        sortBy: "start_movie_time",
        sortOrder: "ASC",
      };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith(
        "/schedules/admin?sortBy=start_movie_time&sortOrder=ASC"
      );
    });

    it("should limit take parameter to 100", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 100,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const filters: ScheduleFilters = { take: 150 };
      const result = await schedulesApi.getAll(filters);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/admin?take=100");
    });

    it("should handle empty filters", async () => {
      const mockResponse: SchedulePaginationResponse = {
        data: [mockSchedule],
        pagination: {
          total: 1,
          page: 1,
          take: 10,
          totalPages: 1,
          activeCount: 1,
          deletedCount: 0,
        },
      };
      mockFetcher.mockResolvedValue(mockResponse);

      const result = await schedulesApi.getAll();

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/admin?");
      expect(result).toEqual(mockResponse);
    });

    it("should handle API error with filters", async () => {
      const error = new Error("Failed to fetch schedules");
      mockFetcher.mockRejectedValue(error);

      const filters: ScheduleFilters = { page: 1 };
      await expect(schedulesApi.getAll(filters)).rejects.toThrow(
        "Failed to fetch schedules"
      );
      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });
  });

  describe("getById - Lấy thông tin chi tiết lịch chiếu", () => {
    it("should fetch schedule by ID successfully", async () => {
      mockFetcher.mockResolvedValue(mockSchedule);

      const result = await schedulesApi.getById(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/1",
        {},
        { auth: true }
      );
      expect(result).toEqual(mockSchedule);
    });

    it("should handle schedule not found", async () => {
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.getById(999)).rejects.toThrow(
        "Schedule not found"
      );
      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });

    it("should handle invalid ID format", async () => {
      const error = new Error("Invalid ID format");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.getById(0)).rejects.toThrow(
        "Invalid ID format"
      );
    });
  });

  describe("create - Tạo lịch chiếu mới (Admin)", () => {
    it("should create schedule successfully", async () => {
      const createData: CreateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        id_Version: 1,
        start_movie_time: "2024-01-01T10:00:00Z",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const createResponse = { message: "Schedule created successfully" };
      mockFetcher.mockResolvedValue(createResponse);

      const result = await schedulesApi.create(createData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        },
        { auth: true }
      );
      expect(result).toEqual(createResponse);
    });

    it("should handle validation error for invalid room", async () => {
      const createData: CreateScheduleDto = {
        cinema_room_id: 999,
        movie_id: 1,
        id_Version: 1,
        start_movie_time: "2024-01-01T10:00:00Z",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const error = new Error("Cinema room not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.create(createData)).rejects.toThrow(
        "Cinema room not found"
      );
    });

    it("should handle validation error for invalid movie", async () => {
      const createData: CreateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 999,
        id_Version: 1,
        start_movie_time: "2024-01-01T10:00:00Z",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const error = new Error("Movie not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.create(createData)).rejects.toThrow(
        "Movie not found"
      );
    });

    it("should handle validation error for time conflict", async () => {
      const createData: CreateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        id_Version: 1,
        start_movie_time: "2024-01-01T10:00:00Z",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const error = new Error("Time conflict with existing schedule");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.create(createData)).rejects.toThrow(
        "Time conflict with existing schedule"
      );
    });

    it("should handle validation error for invalid time format", async () => {
      const createData: CreateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        id_Version: 1,
        start_movie_time: "invalid-time",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const error = new Error("Invalid time format");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.create(createData)).rejects.toThrow(
        "Invalid time format"
      );
    });
  });

  describe("update - Cập nhật lịch chiếu (Admin)", () => {
    it("should update schedule successfully", async () => {
      const updateData: UpdateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        start_movie_time: "2024-01-01T14:00:00Z",
        end_movie_time: "2024-01-01T16:00:00Z",
      };
      const updateResponse = { message: "Schedule updated successfully" };
      mockFetcher.mockResolvedValue(updateResponse);

      const result = await schedulesApi.update(1, updateData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/1",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        },
        { auth: true }
      );
      expect(result).toEqual(updateResponse);
    });

    it("should handle schedule not found for update", async () => {
      const updateData: UpdateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        start_movie_time: "2024-01-01T14:00:00Z",
        end_movie_time: "2024-01-01T16:00:00Z",
      };
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.update(999, updateData)).rejects.toThrow(
        "Schedule not found"
      );
    });

    it("should handle time conflict during update", async () => {
      const updateData: UpdateScheduleDto = {
        cinema_room_id: 1,
        movie_id: 1,
        start_movie_time: "2024-01-01T10:00:00Z",
        end_movie_time: "2024-01-01T12:00:00Z",
      };
      const error = new Error("Time conflict with existing schedule");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.update(1, updateData)).rejects.toThrow(
        "Time conflict with existing schedule"
      );
    });
  });

  describe("softDelete - Xóa mềm lịch chiếu (Admin)", () => {
    it("should soft delete schedule successfully", async () => {
      const softDeleteResponse = {
        msg: "Schedule soft deleted successfully",
        schedule: { ...mockSchedule, is_deleted: true },
      };
      mockFetcher.mockResolvedValue(softDeleteResponse);

      const result = await schedulesApi.softDelete(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/1/soft-delete");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/1/soft-delete",
        {
          method: "PATCH",
        },
        { auth: true }
      );
      expect(result).toEqual(softDeleteResponse);
      expect(result.schedule.is_deleted).toBe(true);
    });

    it("should handle schedule not found for soft delete", async () => {
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.softDelete(999)).rejects.toThrow(
        "Schedule not found"
      );
    });

    it("should handle already soft deleted schedule", async () => {
      const error = new Error("Schedule is already soft deleted");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.softDelete(1)).rejects.toThrow(
        "Schedule is already soft deleted"
      );
    });
  });

  describe("delete - Xóa cứng lịch chiếu (Admin)", () => {
    it("should hard delete schedule successfully", async () => {
      const deleteResponse = { message: "Schedule deleted successfully" };
      mockFetcher.mockResolvedValue(deleteResponse);

      const result = await schedulesApi.delete(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/1",
        {
          method: "DELETE",
        },
        { auth: true }
      );
      expect(result).toEqual(deleteResponse);
    });

    it("should handle schedule not found for hard delete", async () => {
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.delete(999)).rejects.toThrow(
        "Schedule not found"
      );
    });

    it("should handle schedule with active bookings", async () => {
      const error = new Error("Cannot delete schedule with active bookings");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.delete(1)).rejects.toThrow(
        "Cannot delete schedule with active bookings"
      );
    });
  });

  describe("restore - Khôi phục lịch chiếu (Admin)", () => {
    it("should restore schedule successfully", async () => {
      const restoreResponse = { message: "Schedule restored successfully" };
      mockFetcher.mockResolvedValue(restoreResponse);

      const result = await schedulesApi.restore(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/schedules/1/restore");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/schedules/1/restore",
        {
          method: "PATCH",
        },
        { auth: true }
      );
      expect(result).toEqual(restoreResponse);
    });

    it("should handle schedule not found for restore", async () => {
      const error = new Error("Schedule not found");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.restore(999)).rejects.toThrow(
        "Schedule not found"
      );
    });

    it("should handle schedule not soft deleted", async () => {
      const error = new Error("Schedule is not soft deleted");
      mockFetcher.mockRejectedValue(error);

      await expect(schedulesApi.restore(1)).rejects.toThrow(
        "Schedule is not soft deleted"
      );
    });
  });

  describe("Edge Cases và Error Scenarios", () => {
    it("should handle very long movie name", async () => {
      const longMovieSchedule = {
        ...mockSchedule,
        movie: {
          ...mockSchedule.movie,
          name: "Very Long Movie Name With Special Characters And Extended Description For Testing Purposes",
        },
      };
      mockFetcher.mockResolvedValue([longMovieSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].movie.name.length).toBeGreaterThan(50);
    });

    it("should handle emoji in movie name", async () => {
      const emojiMovieSchedule = {
        ...mockSchedule,
        movie: {
          ...mockSchedule.movie,
          name: "Avengers 🎬 Endgame",
        },
      };
      mockFetcher.mockResolvedValue([emojiMovieSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].movie.name).toContain("🎬");
    });

    it("should handle HTML entities in movie name", async () => {
      const htmlMovieSchedule = {
        ...mockSchedule,
        movie: {
          ...mockSchedule.movie,
          name: "Avengers & The Infinity War",
        },
      };
      mockFetcher.mockResolvedValue([htmlMovieSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].movie.name).toContain("&");
    });

    it("should handle different date formats", async () => {
      const dateSchedule = {
        ...mockSchedule,
        start_movie_time: new Date("2024-12-31T23:59:59.999Z"),
        end_movie_time: new Date("2025-01-01T02:59:59.999Z"),
      };
      mockFetcher.mockResolvedValue([dateSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].start_movie_time instanceof Date).toBe(true);
      expect(result[0].end_movie_time instanceof Date).toBe(true);
    });

    it("should handle null values in optional fields", async () => {
      const nullSchedule = {
        ...mockSchedule,
        movie: undefined,
        version: undefined,
      };
      mockFetcher.mockResolvedValue([nullSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].movie).toBeUndefined();
      expect(result[0].version).toBeUndefined();
    });

    it("should handle very high IDs", async () => {
      const highIdSchedule = { ...mockSchedule, id: 999999999 };
      mockFetcher.mockResolvedValue(highIdSchedule);

      const result = await schedulesApi.getById(999999999);

      expect(result.id).toBe(999999999);
    });

    it("should handle special characters in version name", async () => {
      const specialVersionSchedule = {
        ...mockSchedule,
        version: {
          ...mockSchedule.version,
          name: "2D & IMAX",
        },
      };
      mockFetcher.mockResolvedValue([specialVersionSchedule]);

      const result = await schedulesApi.getAllUser();

      expect(result[0].version?.name).toContain("&");
    });
  });
});
