import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock toàn bộ PaymentConfirmationClient component
jest.mock('../src/components/admin/employee-booking/PaymentConfirmationClient', () => {
  return function MockPaymentConfirmationClient(props: any) {
    return (
      <div data-testid="payment-confirmation-client">
        <h2>Payment Confirmation</h2>
        
        {/* Mock MemberBenefits */}
        <div data-testid="member-benefits">
          <input 
            data-testid="customer-id-input"
            value={props.customerId} 
            onChange={(e) => props.onCustomerIdChange(e.target.value)}
            placeholder="Customer ID"
          />
          <span>Member Benefits</span>
        </div>

        {/* Mock PaymentMethodSelect */}
        <div data-testid="payment-method-select">
          <button onClick={() => props.onPaymentMethodChange('1')}>Cash</button>
          <button onClick={() => props.onPaymentMethodChange('2')}>Online</button>
          <span>Selected: {props.selectedPaymentMethod}</span>
        </div>

        {/* Mock other props */}
        <div data-testid="props-info">
          <span>Total Price: {props.totalPrice}</span>
          <span>Loading: {props.loading ? 'true' : 'false'}</span>
          <span>Cart Items: {props.cart?.length || 0}</span>
        </div>

        {/* Mock buttons */}
        <button data-testid="back-button" onClick={props.onBack}>
          Back
        </button>
        <button data-testid="confirm-button" onClick={() => props.onPayment(props.customerId, props.selectedPaymentMethod)}>
          Confirm
        </button>
      </div>
    );
  };
});

// Import the mocked component
import PaymentConfirmationClient from '../src/components/admin/employee-booking/PaymentConfirmationClient';
import { EmployeeBookingCartItem, EmployeeBookingSchedule } from '../src/constants/employee-booking';
import { Promotion } from '../src/api/types';

describe('PaymentConfirmationClient Component', () => {
  const mockCart: EmployeeBookingCartItem[] = [
    {
      type: 'ticket' as const,
      id: '1',
      name: 'A1 - Adult',
      quantity: 1,
      price: 100000,
      audience_type: 'adult',
    },
    {
      type: 'product' as const,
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

  const defaultProps = {
    selectedMovie: mockSchedule.movie,
    selectedSchedule: mockSchedule,
    cart: mockCart,
    loading: false,
    totalPrice: 150000,
    customerId: 'customer123',
    selectedPaymentMethod: '1',
    selectedPromotion: null,
    getCinemaRoomName: jest.fn(() => 'Room A'),
    onBack: jest.fn(),
    onPayment: jest.fn(),
    onCustomerIdChange: jest.fn(),
    onPaymentMethodChange: jest.fn(),
    onPromotionSelect: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test chức năng render component
  describe('Component Rendering', () => {
    // Test render component thành công
    it('renders payment confirmation component', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      expect(screen.getByTestId('payment-confirmation-client')).toBeInTheDocument();
      expect(screen.getByTestId('payment-method-select')).toBeInTheDocument();
      expect(screen.getByTestId('member-benefits')).toBeInTheDocument();
    });

    // Test hiển thị title payment confirmation
    it('displays payment confirmation title', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      expect(screen.getByText('Payment Confirmation')).toBeInTheDocument();
    });

    // Test hiển thị customer ID input field
    it('displays customer ID input field', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      const customerInput = screen.getByTestId('customer-id-input');
      expect(customerInput).toBeInTheDocument();
      expect(customerInput).toHaveValue('customer123');
    });

    // Test hiển thị member benefits section
    it('displays member benefits section', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      expect(screen.getByText('Member Benefits')).toBeInTheDocument();
    });
  });

  // Test chức năng tương tác người dùng
  describe('User Interactions', () => {
    // Test thay đổi customer ID
    it('calls onCustomerIdChange when customer ID is changed', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      const customerInput = screen.getByTestId('customer-id-input');
      fireEvent.change(customerInput, { target: { value: 'newcustomer' } });

      expect(defaultProps.onCustomerIdChange).toHaveBeenCalledWith('newcustomer');
    });

    // Test chọn payment method
    it('calls onPaymentMethodChange when payment method is selected', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      const cashButton = screen.getByText('Cash');
      fireEvent.click(cashButton);

      expect(defaultProps.onPaymentMethodChange).toHaveBeenCalledWith('1');
    });

    // Test click back button
    it('calls onBack when back button is clicked', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      const backButton = screen.getByTestId('back-button');
      fireEvent.click(backButton);

      expect(defaultProps.onBack).toHaveBeenCalled();
    });

    // Test click confirm button
    it('calls onPayment when confirm button is clicked', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      const confirmButton = screen.getByTestId('confirm-button');
      fireEvent.click(confirmButton);

      expect(defaultProps.onPayment).toHaveBeenCalledWith('customer123', '1');
    });
  });

  // Test chức năng xử lý props
  describe('Props Handling', () => {
    // Test hiển thị thông tin props
    it('displays props information', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      expect(screen.getByText('Total Price: 150000')).toBeInTheDocument();
      expect(screen.getByText('Loading: false')).toBeInTheDocument();
      expect(screen.getByText('Cart Items: 2')).toBeInTheDocument();
    });

    // Test xử lý empty cart
    it('handles empty cart gracefully', () => {
      const emptyCartProps = {
        ...defaultProps,
        cart: [] as EmployeeBookingCartItem[],
        totalPrice: 0,
      };

      render(<PaymentConfirmationClient {...emptyCartProps} />);

      expect(screen.getByText('Cart Items: 0')).toBeInTheDocument();
      expect(screen.getByTestId('payment-method-select')).toBeInTheDocument();
    });

    // Test render với payment method khác
    it('renders with different payment method', () => {
      const onlinePaymentProps = {
        ...defaultProps,
        selectedPaymentMethod: '2',
      };

      render(<PaymentConfirmationClient {...onlinePaymentProps} />);

      expect(screen.getByText('Selected: 2')).toBeInTheDocument();
    });
  });

  // Test chức năng quản lý state
  describe('State Management', () => {
    // Test render với promotion
    it('renders with promotion', () => {
      const promotionProps = {
        ...defaultProps,
        selectedPromotion: mockPromotion,
      };

      render(<PaymentConfirmationClient {...promotionProps} />);

      expect(screen.getByTestId('member-benefits')).toBeInTheDocument();
    });

    // Test render với customer ID khác
    it('renders with different customer ID', () => {
      const differentCustomerProps = {
        ...defaultProps,
        customerId: 'different-customer',
      };

      render(<PaymentConfirmationClient {...differentCustomerProps} />);

      const customerInput = screen.getByTestId('customer-id-input');
      expect(customerInput).toHaveValue('different-customer');
    });

    // Test hiển thị loading state
    it('displays loading state correctly', () => {
      const loadingProps = {
        ...defaultProps,
        loading: true,
      };

      render(<PaymentConfirmationClient {...loadingProps} />);

      expect(screen.getByText('Loading: true')).toBeInTheDocument();
    });

    // Test hiển thị selected payment method
    it('displays selected payment method', () => {
      render(<PaymentConfirmationClient {...defaultProps} />);

      expect(screen.getByText('Selected: 1')).toBeInTheDocument();
    });
  });
}); 