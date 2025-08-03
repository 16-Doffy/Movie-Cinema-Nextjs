import { productsServerApi } from "../../src/api/modules/products-server";
import { buildUrl } from "../../src/api/utils";
import { Product } from "../../src/api/modules/products";

// Mock dependencies
jest.mock("../api/utils");

// Mock console methods
const mockConsole = {
  error: jest.fn(),
  log: jest.fn(),
  warn: jest.fn(),
};
global.console = mockConsole as any;

// Mock fetch globally
global.fetch = jest.fn();

// Type definitions for mocks
const mockBuildUrl = buildUrl as jest.MockedFunction<typeof buildUrl>;
const mockFetch = global.fetch as jest.MockedFunction<typeof fetch>;

describe("Products Server API", () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    (mockBuildUrl as jest.Mock).mockImplementation(
      (endpoint: string) => `https://mock-api.test${endpoint}`
    );
  });

  describe("getAllUser", () => {
    const mockAccessToken = "access_token_123";

    describe("Success Cases", () => {
      it("should successfully fetch all products for user", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Popcorn",
            price: "5.00",
            category: "Snacks",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 2,
            name: "Coca Cola",
            price: "3.50",
            category: "Beverages",
            type: "drink",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockBuildUrl).toHaveBeenCalledWith("/products/user");
        expect(mockFetch).toHaveBeenCalledWith(
          "https://mock-api.test/products/user",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${mockAccessToken}`,
              "Content-Type": "application/json",
            },
          }
        );
        expect(result).toEqual(mockProducts);
      });

      it("should handle empty products array", async () => {
        const mockProducts: Product[] = [];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });

      it("should handle single product", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Hot Dog",
            price: "8.00",
            category: "Fast Food",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual(mockProducts);
        expect(result).toHaveLength(1);
      });

      it("should handle products with different types (food, drink, combo)", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Burger",
            price: "12.00",
            category: "Fast Food",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 2,
            name: "Orange Juice",
            price: "4.50",
            category: "Beverages",
            type: "drink",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 3,
            name: "Meal Combo",
            price: "15.00",
            category: "Combos",
            type: "combo",
            discount: 10,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual(mockProducts);
        expect(result).toHaveLength(3);
        expect(result[0].type).toBe("food");
        expect(result[1].type).toBe("drink");
        expect(result[2].type).toBe("combo");
      });

      it("should handle products with discount", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Special Combo",
            price: "20.00",
            category: "Combos",
            type: "combo",
            discount: 15,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].discount).toBe(15);
      });

      it("should handle products without discount", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Regular Food",
            price: "10.00",
            category: "Food",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].discount).toBeUndefined();
      });

      it("should handle large number of products", async () => {
        const mockProducts: Product[] = Array.from(
          { length: 100 },
          (_, index) => ({
            id: index + 1,
            name: `Product ${index + 1}`,
            price: `${(index + 1) * 2}.00`,
            category: "General",
            type: "food" as const,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          })
        );

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toHaveLength(100);
        expect(result[99].name).toBe("Product 100");
      });
    });

    describe("Error Cases", () => {
      it("should handle 401 Unauthorized error", async () => {
        const mockResponse = {
          ok: false,
          status: 401,
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle 403 Forbidden error", async () => {
        const mockResponse = {
          ok: false,
          status: 403,
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle 404 Not Found error", async () => {
        const mockResponse = {
          ok: false,
          status: 404,
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle 500 Internal Server Error", async () => {
        const mockResponse = {
          ok: false,
          status: 500,
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle network error", async () => {
        const networkError = new Error("Network error");
        mockFetch.mockRejectedValue(networkError);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          networkError
        );
        expect(result).toEqual([]);
      });

      it("should handle fetch throwing different error types", async () => {
        const customError = { message: "Custom error", status: 400 };
        mockFetch.mockRejectedValue(customError);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          customError
        );
        expect(result).toEqual([]);
      });
    });

    describe("Response Format Cases", () => {
      it("should handle non-array response and return empty array", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue({ products: [] }),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });

      it("should handle null response and return empty array", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(null),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });

      it("should handle undefined response and return empty array", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(undefined),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });

      it("should handle string response and return empty array", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue("invalid response"),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });

      it("should handle number response and return empty array", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(123),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toEqual([]);
      });
    });

    describe("Access Token Cases", () => {
      it("should handle empty access token", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Test Product",
            price: "10.00",
            category: "Test",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser("");

        expect(mockFetch).toHaveBeenCalledWith(
          "https://mock-api.test/products/user",
          {
            method: "GET",
            headers: {
              Authorization: "Bearer ",
              "Content-Type": "application/json",
            },
          }
        );
        expect(result).toEqual(mockProducts);
      });

      it("should handle undefined access token", async () => {
        const mockProducts: Product[] = [];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(undefined as any);

        expect(mockFetch).toHaveBeenCalledWith(
          "https://mock-api.test/products/user",
          {
            method: "GET",
            headers: {
              Authorization: "Bearer undefined",
              "Content-Type": "application/json",
            },
          }
        );
        expect(result).toEqual(mockProducts);
      });

      it("should handle very long access token", async () => {
        const longToken = "a".repeat(1000);
        const mockProducts: Product[] = [];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(longToken);

        expect(mockFetch).toHaveBeenCalledWith(
          "https://mock-api.test/products/user",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${longToken}`,
              "Content-Type": "application/json",
            },
          }
        );
        expect(result).toEqual(mockProducts);
      });
    });

    describe("Product Data Cases", () => {
      it("should handle products with special characters in names", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Café Latte & Cappuccino",
            price: "6.50",
            category: "Beverages",
            type: "drink",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].name).toBe("Café Latte & Cappuccino");
      });

      it("should handle products with decimal prices", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Premium Coffee",
            price: "7.99",
            category: "Beverages",
            type: "drink",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].price).toBe("7.99");
      });

      it("should handle products with zero price", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Free Sample",
            price: "0.00",
            category: "Samples",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].price).toBe("0.00");
      });

      it("should handle products with very high prices", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Premium Combo",
            price: "999.99",
            category: "Premium",
            type: "combo",
            discount: 20,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].price).toBe("999.99");
        expect(result[0].discount).toBe(20);
      });
    });

    describe("Edge Cases", () => {
      it("should handle json parsing error", async () => {
        const mockResponse = {
          ok: true,
          json: jest.fn().mockRejectedValue(new Error("JSON parse error")),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle response without json method", async () => {
        const mockResponse = {
          ok: true,
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });

      it("should handle response without ok property", async () => {
        const mockResponse = {
          json: jest.fn().mockResolvedValue([]),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );
        expect(result).toEqual([]);
      });
    });

    describe("Integration Tests", () => {
      it("should handle complete successful flow with multiple products", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Popcorn",
            price: "5.00",
            category: "Snacks",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 2,
            name: "Coca Cola",
            price: "3.50",
            category: "Beverages",
            type: "drink",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 3,
            name: "Movie Combo",
            price: "12.00",
            category: "Combos",
            type: "combo",
            discount: 15,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result).toHaveLength(3);
        expect(result[0].type).toBe("food");
        expect(result[1].type).toBe("drink");
        expect(result[2].type).toBe("combo");
        expect(result[2].discount).toBe(15);
      });

      it("should handle error recovery scenario", async () => {
        // First call fails
        const errorResponse = {
          ok: false,
          status: 500,
        };

        mockFetch.mockResolvedValueOnce(errorResponse as any);

        const result1 = await productsServerApi.getAllUser(mockAccessToken);

        expect(result1).toEqual([]);
        expect(mockConsole.error).toHaveBeenCalledWith(
          "❌ Server-side products fetch failed:",
          expect.any(Error)
        );

        // Second call succeeds
        const successResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue([
            {
              id: 1,
              name: "Recovery Product",
              price: "10.00",
              category: "Test",
              type: "food",
              is_deleted: false,
              created_at: "2025-06-01T00:00:00Z",
              updated_at: "2025-06-01T00:00:00Z",
            },
          ]),
        };

        mockFetch.mockResolvedValueOnce(successResponse as any);

        const result2 = await productsServerApi.getAllUser(mockAccessToken);

        expect(result2).toHaveLength(1);
        expect(result2[0].name).toBe("Recovery Product");
      });

      it("should handle products with maximum discount percentage", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Mega Discount Combo",
            price: "100.00",
            category: "Combos",
            type: "combo",
            discount: 100,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].discount).toBe(100);
        expect(result[0].price).toBe("100.00");
      });

      it("should handle products with very long names", async () => {
        const longName =
          "This is a very long product name that exceeds normal length limits and should be handled properly by the system without any issues";
        const mockProducts: Product[] = [
          {
            id: 1,
            name: longName,
            price: "15.00",
            category: "Special",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].name).toBe(longName);
        expect(result[0].name.length).toBeGreaterThan(50);
      });

      it("should handle products with emoji in names", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "🍿 Popcorn Deluxe 🍿",
            price: "8.50",
            category: "Snacks",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
          {
            id: 2,
            name: "🥤 Cola & 🍕 Pizza Combo",
            price: "18.00",
            category: "Combos",
            type: "combo",
            discount: 20,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].name).toBe("🍿 Popcorn Deluxe 🍿");
        expect(result[1].name).toBe("🥤 Cola & 🍕 Pizza Combo");
        expect(result[1].discount).toBe(20);
      });

      it("should handle products with HTML entities in names", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Café & Restaurant Combo",
            price: "25.00",
            category: "Premium",
            type: "combo",
            discount: 30,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].name).toBe("Café & Restaurant Combo");
        expect(result[0].discount).toBe(30);
      });

      it("should handle products with different date formats", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Test Product",
            price: "10.00",
            category: "Test",
            type: "food",
            is_deleted: false,
            created_at: "2025-01-15T10:30:45.123Z",
            updated_at: "2025-01-15T14:22:33.456Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].created_at).toBe("2025-01-15T10:30:45.123Z");
        expect(result[0].updated_at).toBe("2025-01-15T14:22:33.456Z");
      });

      it("should handle products with null values in optional fields", async () => {
        const mockProducts: Product[] = [
          {
            id: 1,
            name: "Basic Product",
            price: "5.00",
            category: "Basic",
            type: "food",
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
            discount: undefined,
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].discount).toBeUndefined();
        expect(result[0].name).toBe("Basic Product");
      });

      it("should handle products with very high IDs", async () => {
        const mockProducts: Product[] = [
          {
            id: 999999,
            name: "High ID Product",
            price: "50.00",
            category: "Premium",
            type: "combo",
            discount: 25,
            is_deleted: false,
            created_at: "2025-06-01T00:00:00Z",
            updated_at: "2025-06-01T00:00:00Z",
          },
        ];

        const mockResponse = {
          ok: true,
          json: jest.fn().mockResolvedValue(mockProducts),
        };

        mockFetch.mockResolvedValue(mockResponse as any);

        const result = await productsServerApi.getAllUser(mockAccessToken);

        expect(result[0].id).toBe(999999);
        expect(result[0].name).toBe("High ID Product");
        expect(result[0].discount).toBe(25);
      });
    });
  });
});
