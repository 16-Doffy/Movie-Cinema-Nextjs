import {
  isPromotionAvailable,
  filterAvailablePromotions,
  validatePromotionForUse,
} from "../src/utils/promotionUtils";
import { Promotion } from "../src/api/types";

describe("Promotion Validation Utils", () => {
  const mockPromotion: Promotion = {
    id: 1,
    title: "Test Promotion",
    detail: "Test promotion details",
    code: "TEST123",
    discount: 10,
    exchange: 100,
    is_active: true,
    start_time: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    end_time: new Date(Date.now() + 86400000).toISOString(), // 1 day from now
    promotion_type_id: 1,
    promotionType: {
      id: 1,
      type: "percentage",
    },
  };

  describe("isPromotionAvailable", () => {
    it("should return available: true for active promotion within time range", () => {
      const result = isPromotionAvailable(mockPromotion);
      expect(result.available).toBe(true);
      expect(result.status).toBe("active");
    });

    it("should return available: false for inactive promotion", () => {
      const inactivePromotion = { ...mockPromotion, is_active: false };
      const result = isPromotionAvailable(inactivePromotion);
      expect(result.available).toBe(false);
      expect(result.status).toBe("inactive");
      expect(result.reason).toBe("Promotion is not active");
    });

    it("should return available: false for promotion that has not started", () => {
      const futurePromotion = {
        ...mockPromotion,
        start_time: new Date(Date.now() + 86400000).toISOString(), // 1 day from now
      };
      const result = isPromotionAvailable(futurePromotion);
      expect(result.available).toBe(false);
      expect(result.status).toBe("upcoming");
      expect(result.reason).toBe("Promotion has not started yet");
    });

    it("should return available: false for expired promotion", () => {
      const expiredPromotion = {
        ...mockPromotion,
        end_time: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      };
      const result = isPromotionAvailable(expiredPromotion);
      expect(result.available).toBe(false);
      expect(result.status).toBe("expired");
      expect(result.reason).toBe("Promotion has expired");
    });

    it("should handle null start_time and end_time", () => {
      const noTimePromotion = {
        ...mockPromotion,
        start_time: null,
        end_time: null,
      };
      const result = isPromotionAvailable(noTimePromotion);
      expect(result.available).toBe(true);
      expect(result.status).toBe("active");
    });
  });

  describe("filterAvailablePromotions", () => {
    it("should filter out unavailable promotions", () => {
      const promotions = [
        mockPromotion,
        { ...mockPromotion, id: 2, is_active: false },
        {
          ...mockPromotion,
          id: 3,
          end_time: new Date(Date.now() - 86400000).toISOString(),
        },
      ];

      const available = filterAvailablePromotions(promotions);
      expect(available).toHaveLength(1);
      expect(available[0].id).toBe(1);
    });

    it("should return empty array when no promotions are available", () => {
      const promotions = [
        { ...mockPromotion, id: 1, is_active: false },
        {
          ...mockPromotion,
          id: 2,
          end_time: new Date(Date.now() - 86400000).toISOString(),
        },
      ];

      const available = filterAvailablePromotions(promotions);
      expect(available).toHaveLength(0);
    });
  });

  describe("validatePromotionForUse", () => {
    it("should not throw error for valid promotion", () => {
      expect(() => validatePromotionForUse(mockPromotion)).not.toThrow();
    });

    it("should throw error for invalid promotion", () => {
      const invalidPromotion = { ...mockPromotion, is_active: false };
      expect(() => validatePromotionForUse(invalidPromotion)).toThrow(
        "Promotion is not available: Promotion is not active"
      );
    });

    it("should throw error for expired promotion", () => {
      const expiredPromotion = {
        ...mockPromotion,
        end_time: new Date(Date.now() - 86400000).toISOString(),
      };
      expect(() => validatePromotionForUse(expiredPromotion)).toThrow(
        "Promotion is not available: Promotion has expired"
      );
    });
  });
});
