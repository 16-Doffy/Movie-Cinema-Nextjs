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

// ====== DI CHUYỂN 3 BIẾN NÀY RA NGOÀI ======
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
// ====== HẾT PHẦN DI CHUYỂN ======

describe('usePayment Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLocation.href = '';
  });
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
  });
  describe('calculateTotal', () => {
    // Test tính tổng giá đúng
   

    // Test trả về 0 cho cart rỗng
    it('should return 0 for empty cart', () => {
      const { result } = renderHook(() => usePayment());

      const total = result.current.calculateTotal([]);

      expect(total).toBe(0);
    });
  });

  // Test chức năng tạo order summary
 


  // Test chức năng loading state
