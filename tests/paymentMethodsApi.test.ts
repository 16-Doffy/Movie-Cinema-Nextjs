import { paymentMethodsApi } from "@/api/modules/payment-methods";
import { fetcher, buildUrl, handleApiError } from "@/api/index";
import {
  CreatePaymentMethodDto,
  UpdatePaymentMethodDto,
  PaymentMethodEntity,
} from "@/api/modules/payment-methods";

jest.mock("@/api/index.ts", () => ({
  fetcher: jest.fn(),
  buildUrl: jest.fn((url: string) => url),
  handleApiError: jest.fn(),
}));

const mockPaymentMethod: PaymentMethodEntity = {
  id: 1,
  name: "Credit Card",
  description: "Pay using Visa or MasterCard",
  is_active: true,
  is_deleted: false,
  created_at: "2025-01-01T00:00:00.000Z",
  updated_at: "2025-01-01T00:00:00.000Z",
};

describe("paymentMethodsApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("getAll should return payment methods", async () => {
    (fetcher as jest.Mock).mockResolvedValue([mockPaymentMethod]);
    const result = await paymentMethodsApi.getAll();
    expect(result).toEqual([mockPaymentMethod]);
    expect(fetcher).toHaveBeenCalledWith("/payment-methods");
  });

  test("getById should return a payment method by ID", async () => {
    (fetcher as jest.Mock).mockResolvedValue(mockPaymentMethod);
    const result = await paymentMethodsApi.getById(1);
    expect(result).toEqual(mockPaymentMethod);
    expect(fetcher).toHaveBeenCalledWith("/payment-methods/1");
  });

  test("create should send POST request with body", async () => {
    const dto: CreatePaymentMethodDto = { method_name: "Cash" };
    (fetcher as jest.Mock).mockResolvedValue(mockPaymentMethod);
    const result = await paymentMethodsApi.create(dto);
    expect(result).toEqual(mockPaymentMethod);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(dto),
      })
    );
  });

  test("update should send PUT request with body", async () => {
    const dto: UpdatePaymentMethodDto = { method_name: "Updated" };
    (fetcher as jest.Mock).mockResolvedValue(mockPaymentMethod);
    const result = await paymentMethodsApi.update(1, dto);
    expect(result).toEqual(mockPaymentMethod);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods/1",
      expect.objectContaining({
        method: "PUT",
        body: JSON.stringify(dto),
      })
    );
  });

  test("softDelete should send PATCH request", async () => {
    const message = { message: "Soft deleted" };
    (fetcher as jest.Mock).mockResolvedValue(message);
    const result = await paymentMethodsApi.softDelete(1);
    expect(result).toEqual(message);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods/1",
      expect.objectContaining({
        method: "PATCH",
      })
    );
  });

  test("restore should send PATCH request to /restore", async () => {
    const message = { message: "Restored" };
    (fetcher as jest.Mock).mockResolvedValue(message);
    const result = await paymentMethodsApi.restore(1);
    expect(result).toEqual(message);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods/1/restore",
      expect.objectContaining({
        method: "PATCH",
      })
    );
  });

  test("delete should send DELETE request", async () => {
    const message = { message: "Deleted" };
    (fetcher as jest.Mock).mockResolvedValue(message);
    const result = await paymentMethodsApi.delete(1);
    expect(result).toEqual(message);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods/1",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });

  test("getAll handles error properly", async () => {
    const error = new Error("Failed to fetch");
    (fetcher as jest.Mock).mockRejectedValue(error);
    await expect(paymentMethodsApi.getAll()).rejects.toThrow("Failed to fetch");
    expect(handleApiError).toHaveBeenCalledWith(error);
  });

  test("create handles error properly", async () => {
    const error = new Error("Create failed");
    (fetcher as jest.Mock).mockRejectedValue(error);
    await expect(
      paymentMethodsApi.create({ method_name: "Bank" })
    ).rejects.toThrow("Create failed");
    expect(handleApiError).toHaveBeenCalledWith(error);
  });

  test("delete handles error properly", async () => {
    const error = new Error("Delete failed");
    (fetcher as jest.Mock).mockRejectedValue(error);
    await expect(paymentMethodsApi.delete(999)).rejects.toThrow(
      "Delete failed"
    );
    expect(handleApiError).toHaveBeenCalledWith(error);
  });
  test("getAllStatus should return payment gateway status with auth", async () => {
    const mockStatus = {
      "Credit Card": { totalSuccess: 100, totalFailed: 5, totalRevenue: 50000 },
      PayPal: { totalSuccess: 80, totalFailed: 2, totalRevenue: 25000 },
    };
    (fetcher as jest.Mock).mockResolvedValue(mockStatus);

    const result = await paymentMethodsApi.getAllStatus();

    expect(result).toEqual(mockStatus);
    expect(fetcher).toHaveBeenCalledWith(
      "/order/admin/check-all-gateway-status",
      undefined,
      { auth: true }
    );
  });

  test("getDailyOrderReport should return daily report with correct query params", async () => {
    const mockResponse = {
      data: [
        {
          paymentMethod: "Credit Card",
          totalOrders: 50,
          totalRevenue: "15000.00",
          totalFail: 2,
          reportDate: "2025-01-15",
        },
      ],
      meta: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
    };
    (fetcher as jest.Mock).mockResolvedValue(mockResponse);

    const result = await paymentMethodsApi.getDailyOrderReport("2025-01-15");

    expect(result).toEqual(mockResponse);
    expect(fetcher).toHaveBeenCalledWith(
      "/overview/reports/daily-orders?page=1&take=10&reportDate=2025-01-15",
      undefined,
      { auth: true }
    );
  });

  test("getDailyOrderReports should handle all optional parameters", async () => {
    const mockResponse = {
      data: [],
      meta: { total: 0, page: 2, pageSize: 5, totalPages: 0 },
    };
    (fetcher as jest.Mock).mockResolvedValue(mockResponse);

    const params = {
      page: 2,
      take: 5,
      search: "credit",
      reportDate: "2025-01-15",
    };

    const result = await paymentMethodsApi.getDailyOrderReports(params);

    expect(result).toEqual(mockResponse);
    expect(fetcher).toHaveBeenCalledWith(
      "/overview/reports/daily-orders?page=2&take=5&search=credit&reportDate=2025-01-15",
      undefined,
      { auth: true }
    );
  });

  test("getDailyOrderReports should handle minimal parameters", async () => {
    const mockResponse = {
      data: [],
      meta: { total: 0, page: 1, pageSize: 10, totalPages: 0 },
    };
    (fetcher as jest.Mock).mockResolvedValue(mockResponse);

    const params = { reportDate: "2025-01-15" };

    const result = await paymentMethodsApi.getDailyOrderReports(params);

    expect(result).toEqual(mockResponse);
    expect(fetcher).toHaveBeenCalledWith(
      "/overview/reports/daily-orders?reportDate=2025-01-15",
      undefined,
      { auth: true }
    );
  });

  test("create should handle CreatePaymentMethodDto with all optional fields", async () => {
    const dto: CreatePaymentMethodDto = {
      method_name: "Apple Pay",
      description: "Pay with Apple Pay",
      is_active: false,
    };
    (fetcher as jest.Mock).mockResolvedValue(mockPaymentMethod);

    const result = await paymentMethodsApi.create(dto);

    expect(result).toEqual(mockPaymentMethod);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })
    );
  });

  test("update should handle UpdatePaymentMethodDto with partial fields", async () => {
    const dto: UpdatePaymentMethodDto = { is_active: false };
    (fetcher as jest.Mock).mockResolvedValue(mockPaymentMethod);

    const result = await paymentMethodsApi.update(5, dto);

    expect(result).toEqual(mockPaymentMethod);
    expect(fetcher).toHaveBeenCalledWith(
      "/payment-methods/5",
      expect.objectContaining({
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })
    );
  });

  test("getById handles error properly", async () => {
    const error = new Error("Payment method not found");
    (fetcher as jest.Mock).mockRejectedValue(error);

    await expect(paymentMethodsApi.getById(999)).rejects.toThrow(
      "Payment method not found"
    );
    expect(handleApiError).toHaveBeenCalledWith(error);
  });

  test("getAllStatus handles error properly", async () => {
    const error = new Error("Unauthorized access");
    (fetcher as jest.Mock).mockRejectedValue(error);

    await expect(paymentMethodsApi.getAllStatus()).rejects.toThrow(
      "Unauthorized access"
    );
    expect(handleApiError).toHaveBeenCalledWith(error);
  });

  test("getDailyOrderReport handles error properly", async () => {
    const error = new Error("Invalid date format");
    (fetcher as jest.Mock).mockRejectedValue(error);

    await expect(
      paymentMethodsApi.getDailyOrderReport("invalid-date")
    ).rejects.toThrow("Invalid date format");
    expect(handleApiError).toHaveBeenCalledWith(error);
  });

  test("restore handles error properly", async () => {
    const error = new Error("Cannot restore active payment method");
    (fetcher as jest.Mock).mockRejectedValue(error);

    await expect(paymentMethodsApi.restore(1)).rejects.toThrow(
      "Cannot restore active payment method"
    );
    expect(handleApiError).toHaveBeenCalledWith(error);
  });
});
