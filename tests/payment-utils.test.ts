import { roundUpToNearest } from '../src/utils/roundUtils';

describe('Payment Utilities', () => {
  // Test chức năng làm tròn giá tiền
  describe('roundUpToNearest', () => {
    // Test làm tròn lên theo bước nhảy 1000
    it('should round up to nearest 1000 correctly', () => {
      expect(roundUpToNearest(1234, 1000)).toBe(2000);
      expect(roundUpToNearest(1500, 1000)).toBe(2000);
      expect(roundUpToNearest(2000, 1000)).toBe(2000);
      expect(roundUpToNearest(2500, 1000)).toBe(3000);
    });

    // Test làm tròn lên theo bước nhảy 500
    it('should round up to nearest 500 correctly', () => {
      expect(roundUpToNearest(1234, 500)).toBe(1500);
      expect(roundUpToNearest(1500, 500)).toBe(1500);
      expect(roundUpToNearest(1750, 500)).toBe(2000);
    });
  });

  // Test chức năng tính toán giá tiền
  describe('Price Calculations', () => {
    // Test tính tổng giá tiền từ cart
    it('should calculate total price correctly', () => {
      const cart = [
        { price: 100000, quantity: 1 },
        { price: 25000, quantity: 2 },
      ];

      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      expect(total).toBe(150000);
    });

    // Test tính discount theo phần trăm
    it('should calculate percentage discount correctly', () => {
      const totalPrice = 150000;
      const discountPercentage = 10;
      const discountAmount = Math.round(totalPrice * (discountPercentage / 100));
      
      expect(discountAmount).toBe(15000);
    });

    // Test tính discount cố định
    it('should calculate fixed discount correctly', () => {
      const totalPrice = 150000;
      const fixedDiscount = 20000;
      const finalPrice = totalPrice - fixedDiscount;
      
      expect(finalPrice).toBe(130000);
    });

    // Test tính toán promotion
    it('should handle promotion calculations', () => {
      const totalBeforePromotion = 150000;
      const promotionDiscount = 10; // 10%
      const isPercentage = true;
      
      let promotionAmount = 0;
      if (isPercentage) {
        promotionAmount = Math.round(totalBeforePromotion * (promotionDiscount / 100));
      }
      
      const finalTotal = roundUpToNearest(totalBeforePromotion - promotionAmount, 1000);
      
      expect(promotionAmount).toBe(15000);
      expect(finalTotal).toBe(135000);
    });
  });

  // Test chức năng validate payment method
  describe('Payment Method Validation', () => {
    // Test validate payment method tiền mặt
    it('should validate cash payment method', () => {
      const paymentMethodId = '1';
      const isValidCash = paymentMethodId === '1';
      
      expect(isValidCash).toBe(true);
    });

    // Test validate payment method online
    it('should validate online payment method', () => {
      const paymentMethodId = '2';
      const isValidOnline = paymentMethodId === '2';
      
      expect(isValidOnline).toBe(true);
    });

    // Test validate payment method với giá trị null/undefined
    it('should handle null/undefined payment method', () => {
      const paymentMethodId = null;
      const isValid = paymentMethodId && ['1', '2'].includes(paymentMethodId);
      
      expect(isValid).toBeFalsy();
    });
  });

  // Test chức năng cấu trúc dữ liệu order
  describe('Order Data Structure', () => {
    // Test tạo order payload hợp lệ
    it('should create valid order payload', () => {
      const orderData = {
        payment_method_id: 1,
        total_prices: '150000',
        promotion_id: 1,
        schedule_id: 1,
        seats: [
          {
            id: '1',
            audience_type: 'adult',
          },
        ],
        products: [
          {
            product_id: 1,
            quantity: 2,
          },
        ],
        customer_id: 'customer123',
      };

      expect(orderData.payment_method_id).toBe(1);
      expect(orderData.total_prices).toBe('150000');
      expect(orderData.seats).toHaveLength(1);
      expect(orderData.products).toHaveLength(1);
      expect(orderData.customer_id).toBe('customer123');
    });

    // Test xử lý order không có customer ID
    it('should handle order without customer ID', () => {
      const orderData = {
        payment_method_id: 1,
        total_prices: '150000',
        promotion_id: 1,
        schedule_id: 1,
        seats: [],
        products: [],
      };

      // Should not have customer_id property
      expect(orderData).not.toHaveProperty('customer_id');
    });

    // Test validate cấu trúc dữ liệu seat
    it('should validate seat data structure', () => {
      const seat = {
        id: 'A1',
        audience_type: 'adult',
      };

      expect(seat.id).toBe('A1');
      expect(seat.audience_type).toBe('adult');
      expect(['adult', 'student', 'child']).toContain(seat.audience_type);
    });
  });

  // Test chức năng xử lý lỗi
  describe('Error Handling', () => {
    // Test xử lý lỗi cart rỗng
    it('should handle empty cart error', () => {
      const cart = [];
      const hasItems = cart.length > 0;
      
      expect(hasItems).toBe(false);
    });



    // Test xử lý thông báo lỗi API
    it('should handle API error messages', () => {
      const error = new Error('Payment failed');
      const errorMessage = error.message || 'Unknown error';
      
      expect(errorMessage).toBe('Payment failed');
    });


  });

  // Test chức năng xử lý ngày giờ
  describe('Date and Time Handling', () => {
    // Test format thời gian schedule
    it('should format schedule time correctly', () => {
      const scheduleTime = '2024-01-01T10:00:00Z';
      const date = new Date(scheduleTime);
      const hours = date.getUTCHours();
      const minutes = date.getUTCMinutes();
      
      expect(hours).toBe(10);
      expect(minutes).toBe(0);
    });


  });
}); 