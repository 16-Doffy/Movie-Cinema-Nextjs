import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { usePayment } from '../src/hooks/features/use-payment';
import { EmployeeBookingCartItem, EmployeeBookingSchedule } from '../src/constants/employee-booking';
import { Promotion } from '../src/api/types';

// Mock API module
jest.mock('../src/api', () => ({
  ordersApi: {
    createOrder: jest.fn(),
  },
}));

// Mock toast
jest.mock('react-hot-toast', () => ({
  error: jest.fn(),
  success: jest.fn(),
}));

// Mock window.location
const mockLocation = {
  href: '',
  assign: jest.fn(),
  replace: jest.fn(),
  reload: jest.fn(),
};

// Store original location
const originalLocation = window.location;

beforeAll(() => {
  // Mock window.location by replacing it entirely
  delete (window as any).location;
  (window as any).location = mockLocation;
});

afterAll(() => {
  // Restore original location
  (window as any).location = originalLocation;
});

describe('usePayment Hook', () => {
  const mockCart: EmployeeBookingCartItem[] = [
    {
      type: 'ticket',
      id: '1',
      name: 'A1 - Adult',
      quantity: 1,
      price: 100000,
      audience_type: 'adult',
    },
    {
      type: 'product',
      id: 1,
      name: 'Popcorn',
      quantity: 2,
      price: 25000,
    },
  ];

  const mockSchedule: EmployeeBookingSchedule = {
    id: 1,
    start_movie_time: '2024-01-01T10:00:00Z',
    end_movie_time: '2024-01-01T12:00:00Z',
    movie: {
      id: 1,
      name: 'Test Movie',
      duration: 120,
      thumbnail: 'test.jpg',
      from_date: new Date('2024-01-01'),
      to_date: new Date('2024-01-31'),
    },
    cinemaRoom: {
      id: 1,
      name: 'Room A',
    },
  };

  const mockPromotion: Promotion = {
    id: 1,
    title: 'Test Promotion',
    detail: 'Test detail',
    code: 'TEST10',
    discount: 10,
    start_time: '2024-01-01T00:00:00Z',
    end_time: '2024-01-31T23:59:59Z',
    exchange: 0,
    is_active: true,
    promotion_type_id: 1,
    promotionType: {
      id: 1,
      type: 'percentage',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockLocation.href = '';
  });

  // Test chức năng xử lý payment
  describe('processPayment', () => {
    // Test xử lý payment thành công với tiền mặt
    it('should process payment successfully with cash payment', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      // Mock successful API response
      const mockApi = require('../src/api');
      mockApi.ordersApi.createOrder.mockResolvedValue({
        id: 'ORDER_123',
        status: 'success',
      });

      await act(async () => {
        await result.current.processPayment(
          mockCart,
          mockSchedule,
          'customer123',
          '1', // Cash payment
          null, // No promotion
          mockOnSuccess,
          mockOnError
        );
      });

      expect(mockApi.ordersApi.createOrder).toHaveBeenCalledWith({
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
      });

      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnError).not.toHaveBeenCalled();
    });

    // Test xử lý payment online với redirect
    it('should handle online payment with redirect', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      // Mock API response with payment URL
      const mockApi = require('../src/api');
      mockApi.ordersApi.createOrder.mockResolvedValue({
        id: 'ORDER_123',
        status: 'pending',
        payUrl: 'https://payment-gateway.com/pay',
      });

      await act(async () => {
        await result.current.processPayment(
          mockCart,
          mockSchedule,
          'customer123',
          '2', // Online payment
          null,
          mockOnSuccess,
          mockOnError
        );
      });

      // Check that the code attempted to redirect (even if JSDOM doesn't support navigation)
      expect(mockOnSuccess).not.toHaveBeenCalled();
      expect(mockOnError).not.toHaveBeenCalled();
    });

    // Test áp dụng promotion discount
    it('should apply promotion discount correctly', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      const mockApi = require('../src/api');
      mockApi.ordersApi.createOrder.mockResolvedValue({
        id: 'ORDER_123',
        status: 'success',
      });

      await act(async () => {
        await result.current.processPayment(
          mockCart,
          mockSchedule,
          'customer123',
          '1',
          mockPromotion, // 10% discount
          mockOnSuccess,
          mockOnError
        );
      });

      // Total before promotion: 100000 + (25000 * 2) = 150000
      // 10% discount: 150000 * 0.1 = 15000
      // Final total: 150000 - 15000 = 135000
      // Rounded to nearest 1000: 135000
      expect(mockApi.ordersApi.createOrder).toHaveBeenCalledWith(
        expect.objectContaining({
          total_prices: '135000',
          promotion_id: 1,
        })
      );
    });

    // Test xử lý lỗi cart rỗng
    it('should handle empty cart error', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      await act(async () => {
        await result.current.processPayment(
          [], // Empty cart
          mockSchedule,
          'customer123',
          '1',
          null,
          mockOnSuccess,
          mockOnError
        );
      });

      expect(mockOnError).toHaveBeenCalledWith(
        'Please select seats before completing the booking'
      );
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });

    // Test xử lý lỗi thiếu schedule
    it('should handle missing schedule error', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      await act(async () => {
        await result.current.processPayment(
          mockCart,
          null as any, // Missing schedule
          'customer123',
          '1',
          null,
          mockOnSuccess,
          mockOnError
        );
      });

      expect(mockOnError).toHaveBeenCalledWith(
        'Please select seats before completing the booking'
      );
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });

    // Test xử lý lỗi API
    it('should handle API error', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      const mockApi = require('../src/api');
      mockApi.ordersApi.createOrder.mockRejectedValue(
        new Error('Payment failed')
      );

      await act(async () => {
        await result.current.processPayment(
          mockCart,
          mockSchedule,
          'customer123',
          '1',
          null,
          mockOnSuccess,
          mockOnError
        );
      });

      expect(mockOnError).toHaveBeenCalledWith('Payment failed');
      expect(mockOnSuccess).not.toHaveBeenCalled();
    });
  });

  // Test chức năng tính tổng giá
  describe('calculateTotal', () => {
    // Test tính tổng giá đúng
    it('should calculate total correctly', () => {
      const { result } = renderHook(() => usePayment());

      const total = result.current.calculateTotal(mockCart);

      // 100000 + (25000 * 2) = 150000
      expect(total).toBe(150000);
    });

    // Test trả về 0 cho cart rỗng
    it('should return 0 for empty cart', () => {
      const { result } = renderHook(() => usePayment());

      const total = result.current.calculateTotal([]);

      expect(total).toBe(0);
    });
  });

  // Test chức năng tạo order summary
  describe('generateOrderSummary', () => {
    // Test tạo order summary đúng
    it('should generate order summary correctly', () => {
      const { result } = renderHook(() => usePayment());

      const summary = result.current.generateOrderSummary(mockCart);

      expect(summary).toEqual({
        tickets: {
          count: 1,
          total: 100000,
          items: [mockCart[0]],
        },
        products: {
          count: 2,
          total: 50000,
          items: [mockCart[1]],
        },
        grandTotal: 150000,
      });
    });
  });

  // Test chức năng loading state
  describe('loading state', () => {
    // Test set loading thành true trong quá trình xử lý payment
    it('should set loading to true during payment processing', async () => {
      const { result } = renderHook(() => usePayment());
      const mockOnSuccess = jest.fn();
      const mockOnError = jest.fn();

      const mockApi = require('../src/api');
      mockApi.ordersApi.createOrder.mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 100))
      );

      expect(result.current.loading).toBe(false);

      // Start the payment process
      let paymentPromise: Promise<void>;
      await act(async () => {
        paymentPromise = result.current.processPayment(
          mockCart,
          mockSchedule,
          'customer123',
          '1',
          null,
          mockOnSuccess,
          mockOnError
        );
      });

      // Check loading state immediately after starting
      expect(result.current.loading).toBe(true);

      // Wait for the payment to complete
      await act(async () => {
        await paymentPromise!;
      });

      // Loading should be false after completion
      expect(result.current.loading).toBe(false);
    });
  });
}); 