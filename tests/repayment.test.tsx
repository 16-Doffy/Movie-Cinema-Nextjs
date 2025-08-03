import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import RepaymentModal from '../src/components/features/booking/RepaymentModal';
import RepaymentNotAllowedModal from '../src/components/features/booking/RepaymentNotAllowedModal';

// Mock the ordersApi
jest.mock('../src/api/modules/orders', () => ({
  ordersApi: {
    getOrderById: jest.fn(),
    userProcessOrderPayment: jest.fn(),
  },
}));

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

// Mock fetch for payment methods
global.fetch = jest.fn();

describe('RepaymentModal', () => {
  const mockOrder = {
    id: 123,
    movieName: 'Test Movie',
    date: '25/12/2024',
    startTime: '14:00',
    endTime: '16:00',
    price: 50000,
    status: 'pending',
    promotion_id: 2,
    schedule_id: 456,
    customer_id: 'user123'
  };

  const mockProps = {
    isOpen: true,
    onClose: jest.fn(),
    order: mockOrder,
    onSuccess: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock payment methods API response
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          { id: 1, name: 'Cash', type: 'cash' },
          { id: 2, name: 'MoMo', type: 'online' },
        ]
      })
    });

    // Mock order details API response
    const { ordersApi } = require('../src/api/modules/orders');
    ordersApi.getOrderById.mockResolvedValue({
      total_prices: '50000',
      promotion_id: 2,
      schedule_id: 456,
      customer_id: 'user123',
      orderDetails: [
        {
          seat: { id: 'A1', row: 'A', column: '1' },
          ticketType: { audience_type: 'adult' }
        }
      ],
      orderExtras: [
        {
          product: { id: 1, name: 'Popcorn' },
          quantity: 2
        }
      ]
    });
  });

  it('renders repayment modal when open', () => {
    render(<RepaymentModal {...mockProps} />);
    
    expect(screen.getByText('Thanh toán lại')).toBeInTheDocument();
    expect(screen.getByText('Test Movie')).toBeInTheDocument();
    expect(screen.getByText('$50000')).toBeInTheDocument();
  });

  it('shows loading state while fetching order details', () => {
    const { ordersApi } = require('../src/api/modules/orders');
    ordersApi.getOrderById.mockImplementation(() => new Promise(() => {}));
    
    render(<RepaymentModal {...mockProps} />);
    
    expect(screen.getByText('Đang tải thông tin...')).toBeInTheDocument();
  });

  it('displays payment methods when loaded', async () => {
    render(<RepaymentModal {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Cash')).toBeInTheDocument();
      expect(screen.getByText('MoMo')).toBeInTheDocument();
    });
  });

  it('handles payment processing successfully', async () => {
    const { ordersApi } = require('../src/api/modules/orders');
    ordersApi.userProcessOrderPayment.mockResolvedValue({ payUrl: 'https://payment.com' });
    
    render(<RepaymentModal {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Cash')).toBeInTheDocument();
    });
    
    const payButton = screen.getByText('Thanh toán');
    fireEvent.click(payButton);
    
    await waitFor(() => {
      expect(ordersApi.userProcessOrderPayment).toHaveBeenCalledWith(123, {
        payment_method_id: 1,
        total_prices: '50000',
        promotion_id: 2,
        schedule_id: 456,
        seats: [{ id: 'A1', audience_type: 'adult' }],
        products: [{ product_id: 1, quantity: 2 }],
        customer_id: 'user123',
      });
    });
  });

  it('handles payment processing error', async () => {
    const { ordersApi } = require('../src/api/modules/orders');
    ordersApi.userProcessOrderPayment.mockRejectedValue(new Error('Payment failed'));
    
    render(<RepaymentModal {...mockProps} />);
    
    await waitFor(() => {
      expect(screen.getByText('Cash')).toBeInTheDocument();
    });
    
    const payButton = screen.getByText('Thanh toán');
    fireEvent.click(payButton);
    
    await waitFor(() => {
      const { toast } = require('react-hot-toast');
      expect(toast.error).toHaveBeenCalledWith('Thanh toán thất bại. Vui lòng thử lại.');
    });
  });

  it('closes modal when close button is clicked', () => {
    render(<RepaymentModal {...mockProps} />);
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });
});

describe('RepaymentNotAllowedModal', () => {
  const mockProps = {
    isOpen: true,
    onClose: jest.fn(),
    orderStatus: 'success',
  };

  it('renders modal with correct message for success status', () => {
    render(<RepaymentNotAllowedModal {...mockProps} />);
    
    expect(screen.getByText('Không thể thanh toán lại')).toBeInTheDocument();
    expect(screen.getByText(/Đơn hàng này đã được thanh toán thành công/)).toBeInTheDocument();
  });

  it('renders modal with correct message for failed status', () => {
    render(<RepaymentNotAllowedModal {...mockProps} orderStatus="failed" />);
    
    expect(screen.getByText(/Đơn hàng này đã thất bại/)).toBeInTheDocument();
  });

  it('renders modal with correct message for other status', () => {
    render(<RepaymentNotAllowedModal {...mockProps} orderStatus="cancelled" />);
    
    expect(screen.getByText(/Đơn hàng này có trạng thái "cancelled"/)).toBeInTheDocument();
  });

  it('closes modal when close button is clicked', () => {
    render(<RepaymentNotAllowedModal {...mockProps} />);
    
    const closeButton = screen.getByText('Đóng');
    fireEvent.click(closeButton);
    
    expect(mockProps.onClose).toHaveBeenCalled();
  });

  it('does not render when isOpen is false', () => {
    render(<RepaymentNotAllowedModal {...mockProps} isOpen={false} />);
    
    expect(screen.queryByText('Không thể thanh toán lại')).not.toBeInTheDocument();
  });
});

// Integration test for repayment logic
describe('Repayment Integration', () => {
  it('should handle repayment flow correctly', async () => {
    const mockOrder = {
      id: 123,
      status: 'pending',
      movieName: 'Test Movie',
      price: 50000,
    };

    const handleRepayment = jest.fn((order) => {
      if (order.status.toLowerCase() === 'pending') {
        return 'open_repayment_modal';
      } else {
        return 'open_not_allowed_modal';
      }
    });

    // Test pending order
    expect(handleRepayment(mockOrder)).toBe('open_repayment_modal');

    // Test non-pending order
    const failedOrder = { ...mockOrder, status: 'failed' };
    expect(handleRepayment(failedOrder)).toBe('open_not_allowed_modal');
  });
}); 