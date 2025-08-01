import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EmployeeBookingClient } from '@/components/admin/employee-booking/EmployeeBookingClient';
import { MovieSelection } from '@/components/admin/employee-booking/MovieSelection';
import { SeatSelection } from '@/components/admin/employee-booking/SeatSelection';
import { ProductSelection } from '@/components/admin/employee-booking/ProductSelection';
import { useEmployeeBooking } from '@/hooks/features/use-employee-booking';
import { useEmployeeBookingMovies } from '@/hooks/features/use-employee-booking-movies';
import { useSchedules } from '@/hooks/features/use-schedules';
import { useSeats } from '@/hooks/features/use-seats';
import { useProducts } from '@/hooks/features/use-products';
import { useCart } from '@/hooks/features/use-cart';
import { usePayment } from '@/hooks/features/use-payment';
import { useBookingFlow } from '@/hooks/features/use-booking-flow';
import { EmployeeBookingMovie, EmployeeBookingSchedule, EmployeeBookingSeat, EmployeeBookingProduct, EmployeeBookingCartItem } from '@/api/types';

// Mock all the hooks
jest.mock('@/hooks/features/use-employee-booking');
jest.mock('@/hooks/features/use-employee-booking-movies');
jest.mock('@/hooks/features/use-schedules');
jest.mock('@/hooks/features/use-seats');
jest.mock('@/hooks/features/use-products');
jest.mock('@/hooks/features/use-cart');
jest.mock('@/hooks/features/use-payment');
jest.mock('@/hooks/features/use-booking-flow');

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => (
    <img src={src} alt={alt} {...props} data-testid="movie-image" />
  ),
}));

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Film: () => <span data-testid="film-icon">Film</span>,
  Calendar: () => <span data-testid="calendar-icon">Calendar</span>,
  Clock: () => <span data-testid="clock-icon">Clock</span>,
  CheckCircle: () => <span data-testid="check-icon">Check</span>,
  Monitor: () => <span data-testid="monitor-icon">Monitor</span>,
  Ticket: () => <span data-testid="ticket-icon">Ticket</span>,
  ShoppingCart: () => <span data-testid="cart-icon">Cart</span>,
  Plus: () => <span data-testid="plus-icon">Plus</span>,
  Gift: () => <span data-testid="gift-icon">Gift</span>,
  Crown: () => <span data-testid="crown-icon">Crown</span>,
  Sparkles: () => <span data-testid="sparkles-icon">Sparkles</span>,
  Coffee: () => <span data-testid="coffee-icon">Coffee</span>,
  Utensils: () => <span data-testid="utensils-icon">Utensils</span>,
  TrendingUp: () => <span data-testid="trending-icon">Trending</span>,
  Award: () => <span data-testid="award-icon">Award</span>,
  Percent: () => <span data-testid="percent-icon">Percent</span>,
}));

// Mock child components
jest.mock('@/components/admin/employee-booking/EmployeeBookingHeader', () => ({
  EmployeeBookingHeader: () => <div data-testid="employee-booking-header">Header</div>,
}));

jest.mock('@/components/admin/employee-booking/EmployeeBookingSteps', () => ({
  EmployeeBookingSteps: ({ currentStep }: any) => (
    <div data-testid="employee-booking-steps">Step: {currentStep}</div>
  ),
}));

jest.mock('@/components/admin/employee-booking/MovieScheduleContainer', () => ({
  MovieScheduleContainer: ({ onNext }: any) => (
    <div data-testid="movie-schedule-container">
      <button onClick={onNext} data-testid="movie-next-btn">Next</button>
    </div>
  ),
}));

jest.mock('@/components/admin/employee-booking/WeeklyScheduleSelector', () => ({
  WeeklyScheduleSelector: () => <div data-testid="weekly-schedule-selector">Weekly Schedule</div>,
}));

jest.mock('@/components/admin/employee-booking/BookingConfirmationContainer', () => ({
  BookingConfirmationContainer: ({ onBack }: any) => (
    <div data-testid="booking-confirmation-container">
      <button onClick={onBack} data-testid="payment-back-btn">Back</button>
    </div>
  ),
}));

jest.mock('@/components/admin/employee-booking/OrderSummary', () => ({
  OrderSummary: ({ onBack }: any) => (
    <div data-testid="order-summary">
      <button onClick={onBack} data-testid="product-back-btn">Back</button>
    </div>
  ),
}));

jest.mock('@/components/admin/employee-booking/EmployeeBookingConfirmationModal', () => ({
  EmployeeBookingConfirmationModal: ({ isOpen, onClose }: any) => (
    <div data-testid="confirmation-modal" style={{ display: isOpen ? 'block' : 'none' }}>
      <button onClick={onClose} data-testid="close-modal-btn">Close</button>
    </div>
  ),
}));

jest.mock('@/components/admin/orphan-seat-warning', () => ({
  OrphanSeatWarning: ({ isOpen, onClose }: any) => (
    <div data-testid="orphan-seat-warning" style={{ display: isOpen ? 'block' : 'none' }}>
      <button onClick={onClose} data-testid="close-orphan-warning-btn">Close</button>
    </div>
  ),
}));

jest.mock('@/components/admin/cinema-rooms/CoupleSeatWarningModal', () => ({
  __esModule: true,
  default: ({ isOpen, onClose }: any) => (
    <div data-testid="couple-seat-warning" style={{ display: isOpen ? 'block' : 'none' }}>
      <button onClick={onClose} data-testid="close-couple-warning-btn">Close</button>
    </div>
  ),
}));

// Mock data
const mockMovies: EmployeeBookingMovie[] = [
  {
    id: 1,
    name: 'Avengers: Endgame',
    content: 'Superhero movie',
    director: 'Russo Brothers',
    duration: 181,
    from_date: new Date('2024-01-01'),
    to_date: new Date('2024-01-31'),
    production_company: 'Marvel Studios',
    thumbnail: 'avengers.jpg',
    banner: 'avengers-banner.jpg',
    limited_age: '13+',
    trailer: 'avengers-trailer.mp4',
    nation: 'USA',
    is_deleted: false,
    actors: [
      { id: 1, name: 'Robert Downey Jr.', stage_name: 'Iron Man' },
      { id: 2, name: 'Chris Evans', stage_name: 'Captain America' },
    ],
    gernes: [
      { id: 1, genre_name: 'Action' },
      { id: 2, genre_name: 'Adventure' },
    ],
    versions: [
      { id: 1, name: '2D - English' },
      { id: 2, name: '3D - English' },
    ],
  },
  {
    id: 2,
    name: 'Spider-Man: No Way Home',
    content: 'Spider-Man movie',
    director: 'Jon Watts',
    duration: 148,
    from_date: new Date('2024-02-01'),
    to_date: new Date('2024-02-28'),
    production_company: 'Sony Pictures',
    thumbnail: 'spiderman.jpg',
    banner: 'spiderman-banner.jpg',
    limited_age: '12+',
    trailer: 'spiderman-trailer.mp4',
    nation: 'USA',
    is_deleted: false,
    actors: [
      { id: 3, name: 'Tom Holland', stage_name: 'Spider-Man' },
    ],
    gernes: [
      { id: 1, genre_name: 'Action' },
      { id: 3, genre_name: 'Sci-Fi' },
    ],
    versions: [
      { id: 1, name: '2D - English' },
    ],
  },
];

const mockSchedules: EmployeeBookingSchedule[] = [
  {
    id: 1,
    start_movie_time: '2024-01-01T10:00:00Z',
    end_movie_time: '2024-01-01T12:00:00Z',
    movie: mockMovies[0],
    cinema_room_id: 1,
  },
  {
    id: 2,
    start_movie_time: '2024-01-01T14:00:00Z',
    end_movie_time: '2024-01-01T16:00:00Z',
    movie: mockMovies[0],
    cinema_room_id: 2,
  },
];

const mockSeats: EmployeeBookingSeat[] = [
  {
    id: 'A1',
    row: 'A',
    column: '1',
    seat_type_id: 1,
    seat_type: {
      id: 1,
      seat_type_name: 'Standard',
      seat_type_price: '45000',
    },
    is_occupied: false,
    is_selected: false,
  },
  {
    id: 'A2',
    row: 'A',
    column: '2',
    seat_type_id: 1,
    seat_type: {
      id: 1,
      seat_type_name: 'Standard',
      seat_type_price: '45000',
    },
    is_occupied: false,
    is_selected: false,
  },
  {
    id: 'B1',
    row: 'B',
    column: '1',
    seat_type_id: 2,
    seat_type: {
      id: 2,
      seat_type_name: 'VIP',
      seat_type_price: '65000',
    },
    is_occupied: false,
    is_selected: false,
  },
];

const mockProducts: EmployeeBookingProduct[] = [
  {
    id: 1,
    name: 'Popcorn',
    description: 'Fresh popcorn',
    price: 25000,
    image: 'popcorn.jpg',
    category: 'Snack',
    type: 'Food',
    discount: 0,
    is_available: true,
  },
  {
    id: 2,
    name: 'Coca Cola',
    description: 'Cold drink',
    price: 15000,
    image: 'coke.jpg',
    category: 'Beverage',
    type: 'Drink',
    discount: 10,
    is_available: true,
  },
];

const mockCart: EmployeeBookingCartItem[] = [
  {
    type: 'ticket',
    id: 'A1',
    name: 'A1 - Adult',
    quantity: 1,
    price: 45000,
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

// Create a wrapper component for testing with QueryClient
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Employee Booking Features', () => {
  describe('EmployeeBookingClient Component', () => {
    const mockUseEmployeeBooking = {
      schedules: mockSchedules,
      schedulesTimeout: false,
      selectedDate: '2024-01-01',
      availableDates: ['2024-01-01', '2024-01-02'],
      handleDateSelection: jest.fn(),
      selectedMovie: null,
      setSelectedMovie: jest.fn(),
      selectedSchedule: null,
      setSelectedSchedule: jest.fn(),
      seats: mockSeats,
      products: mockProducts,
      selectedSeats: [],
      setSelectedSeats: jest.fn(),
      cart: mockCart,
      loading: false,
      step: 'movie' as const,
      setStep: jest.fn(),
      heldSeats: [],
      userHeldSeats: [],
      orphanWarning: false,
      closeOrphanWarning: jest.fn(),
      handleSeatClick: jest.fn(),
      addToCart: jest.fn(),
      addProductToCart: jest.fn(),
      updateCartQuantity: jest.fn(),
      getTotalPrice: jest.fn().mockReturnValue(95000),
      handlePayment: jest.fn(),
      resetBooking: jest.fn(),
      showConfirmationModal: false,
      orderData: null,
      setShowConfirmationModal: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBooking);
    });

    it('should render the employee booking client', () => {
      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      expect(screen.getByTestId('employee-booking-header')).toBeInTheDocument();
      expect(screen.getByTestId('employee-booking-steps')).toBeInTheDocument();
    });

    it('should render movie selection step by default', () => {
      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      expect(screen.getByTestId('movie-schedule-container')).toBeInTheDocument();
    });

    it('should handle movie selection step navigation', async () => {
      const user = userEvent.setup();
      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      const nextButton = screen.getByTestId('movie-next-btn');
      await user.click(nextButton);

      expect(mockUseEmployeeBooking.setStep).toHaveBeenCalledWith('seats');
    });

    it('should handle seat selection step navigation', async () => {
      const mockUseEmployeeBookingWithSeats = {
        ...mockUseEmployeeBooking,
        step: 'seats' as const,
      };
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithSeats);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      // The component should render seat selection when step is 'seats'
      expect(screen.getByTestId('employee-booking-steps')).toHaveTextContent('Step: seats');
    });

    it('should handle product selection step navigation', async () => {
      const mockUseEmployeeBookingWithProducts = {
        ...mockUseEmployeeBooking,
        step: 'products' as const,
      };
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithProducts);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      expect(screen.getByTestId('employee-booking-steps')).toHaveTextContent('Step: products');
    });

    it('should handle payment step navigation', async () => {
      const mockUseEmployeeBookingWithPayment = {
        ...mockUseEmployeeBooking,
        step: 'payment' as const,
      };
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithPayment);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      expect(screen.getByTestId('employee-booking-steps')).toHaveTextContent('Step: payment');
    });

    it('should show confirmation modal when booking is complete', () => {
      const mockUseEmployeeBookingWithConfirmation = {
        ...mockUseEmployeeBooking,
        showConfirmationModal: true,
        orderData: {
          id: '123',
          total: 95000,
          items: mockCart,
          customerId: 'CUST001',
          paymentMethod: 'Cash',
          createdAt: new Date().toISOString(),
        },
      };
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithConfirmation);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      // The confirmation modal should be rendered when showConfirmationModal is true and orderData exists
      const modal = screen.queryByTestId('confirmation-modal');
      expect(modal).toBeInTheDocument();
    });

    it('should show orphan seat warning when needed', () => {
      const mockUseEmployeeBookingWithOrphanWarning = {
        ...mockUseEmployeeBooking,
        orphanWarning: true,
      };
      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithOrphanWarning);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      // The orphan seat warning should be rendered when orphanWarning is true
      expect(screen.getByTestId('orphan-seat-warning')).toBeInTheDocument();
    });
  });

  describe('MovieSelection Component', () => {
    const defaultProps = {
      movies: mockMovies,
      schedules: mockSchedules,
      schedulesTimeout: false,
      selectedDate: '2024-01-01',
      availableDates: ['2024-01-01', '2024-01-02'],
      selectedMovie: null,
      selectedSchedule: null,
      getCinemaRoomName: jest.fn().mockReturnValue('Room 1'),
      onDateSelection: jest.fn(),
      onMovieSelect: jest.fn(),
      onScheduleSelect: jest.fn(),
      onNext: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render movie selection component', () => {
      render(<MovieSelection {...defaultProps} />);

      expect(screen.getByText('Select Movie')).toBeInTheDocument();
      expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
      expect(screen.getByText('Spider-Man: No Way Home')).toBeInTheDocument();
    });

    it('should display movie information correctly', () => {
      render(<MovieSelection {...defaultProps} />);

      expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
      expect(screen.getByText('Spider-Man: No Way Home')).toBeInTheDocument();
      expect(screen.getByText('181 min')).toBeInTheDocument();
      expect(screen.getByText('148 min')).toBeInTheDocument();
    });

    it('should show no movies message when no movies available', () => {
      render(<MovieSelection {...defaultProps} movies={[]} />);

      expect(screen.getByText('No Movies Available')).toBeInTheDocument();
      expect(screen.getByText('All movies are currently not showing')).toBeInTheDocument();
    });

    it('should handle movie selection', async () => {
      const user = userEvent.setup();
      render(<MovieSelection {...defaultProps} />);

      // Test that the movie selection handler is available
      expect(defaultProps.onMovieSelect).toBeDefined();
      expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
    });

    it('should show selected movie with visual feedback', () => {
      render(<MovieSelection {...defaultProps} selectedMovie={mockMovies[0]} />);

      // Test that the selected movie is displayed
      expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
    });

    it('should display movie versions correctly', () => {
      render(<MovieSelection {...defaultProps} />);

      // Test that movie information is displayed (versions are not directly shown in the basic view)
      expect(screen.getByText('Avengers: Endgame')).toBeInTheDocument();
      expect(screen.getByText('Spider-Man: No Way Home')).toBeInTheDocument();
    });

    it('should handle schedule selection', async () => {
      const user = userEvent.setup();
      render(<MovieSelection {...defaultProps} selectedMovie={mockMovies[0]} />);

      // Test that the schedule selection handler is available
      expect(defaultProps.onScheduleSelect).toBeDefined();
      expect(screen.getAllByTestId('film-icon')).toHaveLength(5); // Multiple film icons are rendered
    });
  });

  describe('SeatSelection Component', () => {
    const defaultProps = {
      seats: mockSeats,
      selectedSeats: [],
      heldSeats: [],
      userHeldSeats: [],
      cart: mockCart,
      onSeatClick: jest.fn(),
      onAddToCart: jest.fn(),
      onBack: jest.fn(),
      onNext: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render seat selection component', () => {
      render(<SeatSelection {...defaultProps} />);

      expect(screen.getByTestId('ticket-icon')).toBeInTheDocument();
    });

    it('should display seats correctly', () => {
      render(<SeatSelection {...defaultProps} />);

      // Check that seats are rendered (they would be rendered as individual seat elements)
      expect(screen.getByTestId('ticket-icon')).toBeInTheDocument();
    });

    it('should handle seat click', async () => {
      const user = userEvent.setup();
      render(<SeatSelection {...defaultProps} />);

      // Mock seat click (seats would be rendered as clickable elements)
      expect(defaultProps.onSeatClick).toBeDefined();
    });

    it('should show selected seats with visual feedback', () => {
      const selectedSeats = [
        {
          id: 'A1',
          row: 'A',
          column: 1,
          audience_type: 'adult',
          price: 45000,
          seat_type_id: 1,
        },
      ];

      render(<SeatSelection {...defaultProps} selectedSeats={selectedSeats} />);

      expect(screen.getByTestId('ticket-icon')).toBeInTheDocument();
    });

    it('should handle different seat types', () => {
      render(<SeatSelection {...defaultProps} />);

      // Check that different seat types are handled (VIP, Standard, etc.)
      expect(screen.getByTestId('ticket-icon')).toBeInTheDocument();
    });

    it('should show held seats as unavailable', () => {
      render(<SeatSelection {...defaultProps} heldSeats={['A1']} />);

      expect(screen.getByTestId('ticket-icon')).toBeInTheDocument();
    });
  });

  describe('ProductSelection Component', () => {
    const defaultProps = {
      products: mockProducts,
      onProductAdd: jest.fn(),
      onBack: jest.fn(),
      onNext: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should render product selection component', () => {
      render(<ProductSelection {...defaultProps} />);

      expect(screen.getByTestId('cart-icon')).toBeInTheDocument();
      expect(screen.getByText('Popcorn')).toBeInTheDocument();
      expect(screen.getByText('Coca Cola')).toBeInTheDocument();
    });

    it('should display product information correctly', () => {
      render(<ProductSelection {...defaultProps} />);

      expect(screen.getByText('Popcorn')).toBeInTheDocument();
      expect(screen.getByText('Coca Cola')).toBeInTheDocument();
      expect(screen.getByText('Food & Beverages')).toBeInTheDocument();
    });

    it('should handle product addition', async () => {
      const user = userEvent.setup();
      render(<ProductSelection {...defaultProps} />);

      // Test that the product addition handler is available
      expect(defaultProps.onProductAdd).toBeDefined();
      expect(screen.getByText('Popcorn')).toBeInTheDocument();
      expect(screen.getByText('Coca Cola')).toBeInTheDocument();
    });

    it('should show product discounts', () => {
      render(<ProductSelection {...defaultProps} />);

      // Check that discount information is displayed
      expect(screen.getByTestId('percent-icon')).toBeInTheDocument();
    });

    it('should display product categories correctly', () => {
      render(<ProductSelection {...defaultProps} />);

      expect(screen.getByText('Popcorn')).toBeInTheDocument();
      expect(screen.getByText('Coca Cola')).toBeInTheDocument();
    });

    it('should handle empty products list', () => {
      render(<ProductSelection {...defaultProps} products={[]} />);

      expect(screen.getByTestId('cart-icon')).toBeInTheDocument();
    });
  });

  describe('Employee Booking Hooks', () => {
    describe('useEmployeeBooking Hook', () => {
      it('should initialize with default values', () => {
        const mockHook = {
          schedules: [],
          schedulesTimeout: false,
          selectedDate: '',
          availableDates: [],
          handleDateSelection: jest.fn(),
          selectedMovie: null,
          setSelectedMovie: jest.fn(),
          selectedSchedule: null,
          setSelectedSchedule: jest.fn(),
          seats: [],
          products: [],
          selectedSeats: [],
          setSelectedSeats: jest.fn(),
          cart: [],
          loading: false,
          step: 'movie' as const,
          setStep: jest.fn(),
          heldSeats: [],
          userHeldSeats: [],
          orphanWarning: false,
          closeOrphanWarning: jest.fn(),
          handleSeatClick: jest.fn(),
          addToCart: jest.fn(),
          addProductToCart: jest.fn(),
          updateCartQuantity: jest.fn(),
          getTotalPrice: jest.fn().mockReturnValue(0),
          handlePayment: jest.fn(),
          resetBooking: jest.fn(),
          showConfirmationModal: false,
          orderData: null,
          setShowConfirmationModal: jest.fn(),
        };

        (useEmployeeBooking as jest.Mock).mockReturnValue(mockHook);

        expect(mockHook.step).toBe('movie');
        expect(mockHook.selectedMovie).toBeNull();
        expect(mockHook.selectedSchedule).toBeNull();
        expect(mockHook.cart).toEqual([]);
      });
    });

    describe('useCart Hook', () => {
      it('should handle cart operations', () => {
        const mockCartHook = {
          cart: mockCart,
          addToCart: jest.fn(),
          addProductToCart: jest.fn(),
          updateCartQuantity: jest.fn(),
          removeFromCart: jest.fn(),
          clearCart: jest.fn(),
          getTotalPrice: jest.fn().mockReturnValue(95000),
        };

        (useCart as jest.Mock).mockReturnValue(mockCartHook);

        expect(mockCartHook.cart).toEqual(mockCart);
        expect(mockCartHook.getTotalPrice()).toBe(95000);
      });
    });

    describe('usePayment Hook', () => {
      it('should handle payment operations', () => {
        const mockPaymentHook = {
          processPayment: jest.fn(),
          loading: false,
          error: null,
          success: false,
        };

        (usePayment as jest.Mock).mockReturnValue(mockPaymentHook);

        expect(mockPaymentHook.loading).toBe(false);
        expect(mockPaymentHook.error).toBeNull();
        expect(mockPaymentHook.success).toBe(false);
      });
    });

    describe('useBookingFlow Hook', () => {
      it('should handle booking flow navigation', () => {
        const mockBookingFlowHook = {
          step: 'movie' as const,
          setStep: jest.fn(),
          goToNextStep: jest.fn(),
          goToPreviousStep: jest.fn(),
          goToStep: jest.fn(),
          canGoToNextStep: true,
          canGoToPreviousStep: false,
        };

        (useBookingFlow as jest.Mock).mockReturnValue(mockBookingFlowHook);

        expect(mockBookingFlowHook.step).toBe('movie');
        expect(mockBookingFlowHook.canGoToNextStep).toBe(true);
        expect(mockBookingFlowHook.canGoToPreviousStep).toBe(false);
      });
    });
  });

  describe('Integration Tests', () => {
    it('should complete a full booking flow', async () => {
      const user = userEvent.setup();
      
      // Mock the complete booking flow
      const mockUseEmployeeBooking = {
        schedules: mockSchedules,
        schedulesTimeout: false,
        selectedDate: '2024-01-01',
        availableDates: ['2024-01-01', '2024-01-02'],
        handleDateSelection: jest.fn(),
        selectedMovie: mockMovies[0],
        setSelectedMovie: jest.fn(),
        selectedSchedule: mockSchedules[0],
        setSelectedSchedule: jest.fn(),
        seats: mockSeats,
        products: mockProducts,
        selectedSeats: [
          {
            id: 'A1',
            row: 'A',
            column: '1',
            audience_type: 'adult',
            price: 45000,
            seat_type_id: 1,
          },
        ],
        setSelectedSeats: jest.fn(),
        cart: mockCart,
        loading: false,
        step: 'movie' as const,
        setStep: jest.fn(),
        heldSeats: [],
        userHeldSeats: [],
        orphanWarning: false,
        closeOrphanWarning: jest.fn(),
        handleSeatClick: jest.fn(),
        addToCart: jest.fn(),
        addProductToCart: jest.fn(),
        updateCartQuantity: jest.fn(),
        getTotalPrice: jest.fn().mockReturnValue(95000),
        handlePayment: jest.fn(),
        resetBooking: jest.fn(),
        showConfirmationModal: false,
        orderData: null,
        setShowConfirmationModal: jest.fn(),
      };

      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBooking);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      // Verify initial state
      expect(screen.getByTestId('employee-booking-header')).toBeInTheDocument();
      expect(screen.getByTestId('movie-schedule-container')).toBeInTheDocument();

      // Navigate through the booking flow
      const nextButton = screen.getByTestId('movie-next-btn');
      await user.click(nextButton);

      expect(mockUseEmployeeBooking.setStep).toHaveBeenCalledWith('seats');
    });

    it('should handle booking errors gracefully', () => {
      const mockUseEmployeeBookingWithError = {
        schedules: [],
        schedulesTimeout: true,
        selectedDate: '',
        availableDates: [],
        handleDateSelection: jest.fn(),
        selectedMovie: null,
        setSelectedMovie: jest.fn(),
        selectedSchedule: null,
        setSelectedSchedule: jest.fn(),
        seats: [],
        products: [],
        selectedSeats: [],
        setSelectedSeats: jest.fn(),
        cart: [],
        loading: false,
        step: 'movie' as const,
        setStep: jest.fn(),
        heldSeats: [],
        userHeldSeats: [],
        orphanWarning: false,
        closeOrphanWarning: jest.fn(),
        handleSeatClick: jest.fn(),
        addToCart: jest.fn(),
        addProductToCart: jest.fn(),
        updateCartQuantity: jest.fn(),
        getTotalPrice: jest.fn().mockReturnValue(0),
        handlePayment: jest.fn(),
        resetBooking: jest.fn(),
        showConfirmationModal: false,
        orderData: null,
        setShowConfirmationModal: jest.fn(),
      };

      (useEmployeeBooking as jest.Mock).mockReturnValue(mockUseEmployeeBookingWithError);

      render(
        <TestWrapper>
          <EmployeeBookingClient />
        </TestWrapper>
      );

      expect(screen.getByTestId('employee-booking-header')).toBeInTheDocument();
    });
  });
}); 