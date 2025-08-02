import { paymentMethodsApi } from "../../src/api/modules/payment-methods";
import { fetcher, buildUrl, handleApiError } from "../../src/api/index";

// Mock dependencies
jest.mock("../../src/api/index");

// Mock console methods
const mockConsole = {
  error: jest.fn(),
  log: jest.fn(),
  warn: jest.fn(),
};
global.console = mockConsole as any;

// Type definitions for mocks
const mockFetcher = fetcher as jest.MockedFunction<typeof fetcher>;
const mockBuildUrl = buildUrl as jest.MockedFunction<typeof buildUrl>;
const mockHandleApiError = handleApiError as jest.MockedFunction<
  typeof handleApiError
>;

describe("Payment Methods API", () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    (mockBuildUrl as jest.Mock).mockImplementation(
      (endpoint: string) => `https://mock-api.test${endpoint}`
    );
  });

  describe("getAll", () => {
    it("should successfully fetch all payment methods", async () => {
      const mockResponse = [
        {
          id: 1,
          name: "Credit Card",
          description: "Credit card payment",
          is_active: true,
          is_deleted: false,
          created_at: "2025-06-01T00:00:00Z",
          updated_at: "2025-06-01T00:00:00Z",
        },
        {
          id: 2,
          name: "PayPal",
          description: "PayPal payment",
          is_active: true,
          is_deleted: false,
          created_at: "2025-06-01T00:00:00Z",
          updated_at: "2025-06-01T00:00:00Z",
        },
      ];

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.getAll();

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle API error when fetching all payment methods", async () => {
      const error = new Error("Network error");
      mockFetcher.mockRejectedValue(error);

      await expect(paymentMethodsApi.getAll()).rejects.toThrow("Network error");

      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });
  });

  describe("getById", () => {
    it("should successfully fetch payment method by ID", async () => {
      const mockResponse = {
        id: 1,
        name: "Credit Card",
        description: "Credit card payment",
        is_active: true,
        is_deleted: false,
        created_at: "2025-06-01T00:00:00Z",
        updated_at: "2025-06-01T00:00:00Z",
      };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.getById(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods/1"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle 404 error when payment method doesn't exist", async () => {
      const error = new Error("Not Found");
      (error as any).status = 404;
      mockFetcher.mockRejectedValue(error);

      await expect(paymentMethodsApi.getById(999)).rejects.toThrow("Not Found");
    });
  });

  describe("create", () => {
    it("should successfully create a new payment method", async () => {
      const createData = {
        method_name: "Bitcoin",
        description: "Cryptocurrency payment",
        is_active: true,
      };

      const mockResponse = {
        id: 3,
        name: "Bitcoin",
        description: "Cryptocurrency payment",
        is_active: true,
        is_deleted: false,
        created_at: "2025-06-01T00:00:00Z",
        updated_at: "2025-06-01T00:00:00Z",
      };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.create(createData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle validation error when creating payment method", async () => {
      const createData = {
        method_name: "",
        description: "Invalid payment method",
      };

      const error = new Error("Validation failed");
      (error as any).status = 400;
      mockFetcher.mockRejectedValue(error);

      await expect(paymentMethodsApi.create(createData)).rejects.toThrow(
        "Validation failed"
      );

      expect(mockHandleApiError).toHaveBeenCalledWith(error);
    });
  });

  describe("update", () => {
    it("should successfully update a payment method", async () => {
      const updateData = {
        method_name: "Updated Credit Card",
        description: "Updated description",
        is_active: false,
      };

      const mockResponse = {
        id: 1,
        name: "Updated Credit Card",
        description: "Updated description",
        is_active: false,
        is_deleted: false,
        created_at: "2025-06-01T00:00:00Z",
        updated_at: "2025-06-02T00:00:00Z",
      };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.update(1, updateData);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods/1",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updateData),
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle 404 error when updating non-existent payment method", async () => {
      const updateData = {
        method_name: "Updated Method",
      };

      const error = new Error("Payment method not found");
      (error as any).status = 404;
      mockFetcher.mockRejectedValue(error);

      await expect(paymentMethodsApi.update(999, updateData)).rejects.toThrow(
        "Payment method not found"
      );
    });
  });

  describe("softDelete", () => {
    it("should successfully soft delete a payment method", async () => {
      const mockResponse = {
        message: "Payment method soft deleted successfully",
      };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.softDelete(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods/1",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
        }
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe("restore", () => {
    it("should successfully restore a soft deleted payment method", async () => {
      const mockResponse = { message: "Payment method restored successfully" };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.restore(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods/1/restore");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods/1/restore",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
        }
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe("delete", () => {
    it("should successfully permanently delete a payment method", async () => {
      const mockResponse = { message: "Payment method permanently deleted" };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.delete(1);

      expect(mockBuildUrl).toHaveBeenCalledWith("/payment-methods/1");
      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods/1",
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle deletion of payment method with active orders", async () => {
      const error = new Error(
        "Cannot delete payment method with active orders"
      );
      (error as any).status = 409;
      mockFetcher.mockRejectedValue(error);

      await expect(paymentMethodsApi.delete(1)).rejects.toThrow(
        "Cannot delete payment method with active orders"
      );
    });
  });

  describe("Integration Tests", () => {
    it("should handle complete CRUD operations flow", async () => {
      // Create
      const createData = {
        method_name: "Test Payment",
        description: "Test description",
        is_active: true,
      };

      const createResponse = {
        id: 5,
        name: "Test Payment",
        description: "Test description",
        is_active: true,
        is_deleted: false,
        created_at: "2025-06-01T00:00:00Z",
        updated_at: "2025-06-01T00:00:00Z",
      };

      mockFetcher.mockResolvedValueOnce(createResponse);

      const created = await paymentMethodsApi.create(createData);
      expect(created).toEqual(createResponse);

      // Update
      const updateData = {
        method_name: "Updated Test Payment",
        is_active: false,
      };

      const updateResponse = {
        ...createResponse,
        name: "Updated Test Payment",
        is_active: false,
        updated_at: "2025-06-02T00:00:00Z",
      };

      mockFetcher.mockResolvedValueOnce(updateResponse);

      const updated = await paymentMethodsApi.update(5, updateData);
      expect(updated).toEqual(updateResponse);

      // Soft Delete
      const softDeleteResponse = {
        message: "Payment method soft deleted successfully",
      };
      mockFetcher.mockResolvedValueOnce(softDeleteResponse);

      const softDeleted = await paymentMethodsApi.softDelete(5);
      expect(softDeleted).toEqual(softDeleteResponse);

      // Restore
      const restoreResponse = {
        message: "Payment method restored successfully",
      };
      mockFetcher.mockResolvedValueOnce(restoreResponse);

      const restored = await paymentMethodsApi.restore(5);
      expect(restored).toEqual(restoreResponse);

      // Delete
      const deleteResponse = { message: "Payment method permanently deleted" };
      mockFetcher.mockResolvedValueOnce(deleteResponse);

      const deleted = await paymentMethodsApi.delete(5);
      expect(deleted).toEqual(deleteResponse);
    });

    it("should handle payment methods with special characters in names", async () => {
      const createData = {
        method_name: "PayPal & Credit Card",
        description: "Special payment method with & symbol",
        is_active: true,
      };

      const mockResponse = {
        id: 6,
        name: "PayPal & Credit Card",
        description: "Special payment method with & symbol",
        is_active: true,
        is_deleted: false,
        created_at: "2025-06-01T00:00:00Z",
        updated_at: "2025-06-01T00:00:00Z",
      };

      mockFetcher.mockResolvedValue(mockResponse);

      const result = await paymentMethodsApi.create(createData);

      expect(mockFetcher).toHaveBeenCalledWith(
        "https://mock-api.test/payment-methods",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(createData),
        }
      );
      expect(result).toEqual(mockResponse);
    });
  });
});
