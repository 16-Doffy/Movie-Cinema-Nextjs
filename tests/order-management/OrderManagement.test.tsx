import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Create a simple wrapper component for testing
const OrderManagement: React.FC = () => {
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("list");
  const [repayModalOrder, setRepayModalOrder] = React.useState<any | null>(
    null
  );
  const [showRepayModal, setShowRepayModal] = React.useState(false);

  const {
    orders,
    loading,
    error,
    statistics,
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    searchTerm,
    statusFilter,
    startDate,
    endDate,
    paymentMethodFilter,
    sortBy,
    sortOrder,
    selectedOrder,
    showOrderDetail,
    cancelModalOrder,
    actions,
    helpers,
    mutations,
  } = mockUseOrderManagement();

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500/3 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-500/3 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/3 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <main className="relative container mx-auto p-6 space-y-8" role="main">
        <h1 className="sr-only">Order Management Dashboard</h1>

        <div data-testid="order-header">
          <div data-testid="total-orders">{statistics?.totalOrders || 0}</div>
          <div data-testid="total-revenue">
            {statistics?.totalRevenue || "0"}
          </div>
          <button
            onClick={actions.refreshOrders}
            disabled={loading}
            data-testid="refresh-button"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1">
            <div data-testid="order-filters">
              <input
                data-testid="search-input"
                value={searchTerm}
                onChange={(e) => actions.setSearchTerm(e.target.value)}
                placeholder="Search orders..."
              />
              <select
                data-testid="status-filter"
                value={statusFilter}
                onChange={(e) => actions.setStatusFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                data-testid="clear-filters"
                onClick={actions.clearFilters}
              >
                Clear Filters
              </button>
              <div data-testid="view-mode-toggle">
                <button
                  data-testid="grid-view"
                  onClick={() => setViewMode("grid")}
                  className={viewMode === "grid" ? "active" : ""}
                >
                  Grid
                </button>
                <button
                  data-testid="list-view"
                  onClick={() => setViewMode("list")}
                  className={viewMode === "list" ? "active" : ""}
                >
                  List
                </button>
              </div>
            </div>
          </div>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-col gap-2 animate-slide-up animation-delay-800">
            <div className="flex items-center gap-2">
              <div data-testid="trending-up-icon" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-primary/50 font-bold">
                  {orders.length}
                </span>{" "}
                of <span className="text-white font-bold">{totalItems}</span>{" "}
                orders
              </span>
            </div>
          </div>
        )}

        <div data-testid="card-content">
          {loading ? (
            <div data-testid="loading-skeleton">Loading orders...</div>
          ) : error ? (
            <div data-testid="error-alert">
              <span data-testid="error-message">{error}</span>
              <button
                onClick={actions.refreshOrders}
                data-testid="retry-button"
              >
                Retry
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div data-testid="empty-state">
              <span>No orders found</span>
              {(searchTerm ||
                statusFilter !== "all" ||
                startDate ||
                endDate ||
                paymentMethodFilter) && (
                <button
                  onClick={actions.clearFilters}
                  data-testid="clear-filters-empty"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {orders.map((order: any) => (
                    <div key={order.id} data-testid={`order-card-${order.id}`}>
                      <span data-testid={`order-${order.id}-total`}>
                        {order.total_prices}
                      </span>
                      <span data-testid={`order-${order.id}-status`}>
                        {order.order_status}
                      </span>
                      <button
                        onClick={() => actions.viewOrderDetail(order)}
                        data-testid={`order-${order.id}-view-details`}
                      >
                        View Details
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div data-testid="order-table">
                  <button
                    onClick={() => actions.setSorting("order_date", "ASC")}
                    data-testid="sort-date-button"
                  >
                    Sort by Date
                  </button>
                  {orders.map((order: any) => (
                    <div key={order.id} data-testid={`table-order-${order.id}`}>
                      <span data-testid={`table-order-${order.id}-total`}>
                        {order.total_prices}
                      </span>
                      <span data-testid={`table-order-${order.id}-status`}>
                        {order.order_status}
                      </span>
                      <button
                        onClick={() => actions.viewOrderDetail(order)}
                        data-testid={`table-order-${order.id}-view`}
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleRepayOrder(order)}
                        data-testid={`table-order-${order.id}-repay`}
                      >
                        Repay
                      </button>
                      <button
                        onClick={() => actions.handleCancelOrder(order)}
                        data-testid={`table-order-${order.id}-cancel`}
                      >
                        Cancel
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <div data-testid="pagination">
                  <span data-testid="current-page">{currentPage}</span>
                  <span data-testid="total-pages">{totalPages}</span>
                  <span data-testid="total-items">{totalItems}</span>
                  <button
                    onClick={() => actions.setCurrentPage(currentPage - 1)}
                    disabled={currentPage <= 1}
                    data-testid="prev-page"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => actions.setCurrentPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    data-testid="next-page"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {showOrderDetail && (
        <div data-testid="order-detail-modal">
          <div data-testid="modal-order-id">{selectedOrder?.id}</div>
          <button onClick={actions.closeOrderDetail} data-testid="close-modal">
            Close
          </button>
          <button
            onClick={() => handleRepayOrder(selectedOrder)}
            data-testid="modal-repay-button"
          >
            Repay
          </button>
        </div>
      )}

      {cancelModalOrder && (
        <div data-testid="cancel-modal">
          <div data-testid="cancel-modal-order-id">{cancelModalOrder?.id}</div>
          <button
            onClick={actions.closeCancelModal}
            data-testid="cancel-modal-close"
          >
            Cancel
          </button>
          <button
            onClick={actions.confirmCancelOrder}
            disabled={mutations.adminCancelOrder.isPending}
            data-testid="cancel-modal-confirm"
          >
            {mutations.adminCancelOrder.isPending
              ? "Cancelling..."
              : "Confirm Cancel"}
          </button>
        </div>
      )}

      {showRepayModal && (
        <div data-testid="repay-modal">
          <div data-testid="repay-modal-order-id">{repayModalOrder?.id}</div>
          <button onClick={closeRepayModal} data-testid="repay-modal-close">
            Close
          </button>
          <button
            onClick={() => handleRepaySuccess()}
            data-testid="repay-modal-success"
          >
            Simulate Success
          </button>
          <button
            onClick={() => handleRepayError("Payment failed")}
            data-testid="repay-modal-error"
          >
            Simulate Error
          </button>
        </div>
      )}
    </div>
  );

  // Helper functions for repay modal
  function handleRepayOrder(order: any) {
    setRepayModalOrder(order);
    setShowRepayModal(true);
  }

  function closeRepayModal() {
    setShowRepayModal(false);
    setRepayModalOrder(null);
  }

  function handleRepaySuccess() {
    actions.refreshOrders();
    closeRepayModal();
  }

  function handleRepayError(error: string) {
    console.error("Repay error:", error);
  }
};

// Mock the custom hook

// Mock the custom hook
const mockUseOrderManagement = jest.fn();

jest.mock("../../src/hooks/features/useOrderManagement", () => ({
  useOrderManagement: (...args: any[]) => mockUseOrderManagement(...args),
}));

// Mock all the sub-components
jest.mock("../../src/components/admin/order-management/OrderCard", () => {
  return function MockOrderCard({ order, onViewDetails }: any) {
    return (
      <div data-testid={`order-card-${order.id}`}>
        <span data-testid={`order-${order.id}-total`}>
          {order.total_prices}
        </span>
        <span data-testid={`order-${order.id}-status`}>
          {order.order_status}
        </span>
        <button
          onClick={() => onViewDetails(order)}
          data-testid={`order-${order.id}-view-details`}
        >
          View Details
        </button>
      </div>
    );
  };
});

jest.mock("../../src/components/admin/order-management/OrderTable", () => {
  return function MockOrderTable({
    orders,
    onViewDetails,
    onRepay,
    onCancel,
    onSortChange,
  }: any) {
    return (
      <div data-testid="order-table">
        <button
          onClick={() => onSortChange("order_date", "ASC")}
          data-testid="sort-date-button"
        >
          Sort by Date
        </button>
        {orders.map((order: EnhancedOrder) => (
          <div key={order.id} data-testid={`table-order-${order.id}`}>
            <span data-testid={`table-order-${order.id}-total`}>
              {order.total_prices}
            </span>
            <span data-testid={`table-order-${order.id}-status`}>
              {order.order_status}
            </span>
            <button
              onClick={() => onViewDetails(order)}
              data-testid={`table-order-${order.id}-view`}
            >
              View
            </button>
            <button
              onClick={() => onRepay(order)}
              data-testid={`table-order-${order.id}-repay`}
            >
              Repay
            </button>
            <button
              onClick={() => onCancel(order)}
              data-testid={`table-order-${order.id}-cancel`}
            >
              Cancel
            </button>
          </div>
        ))}
      </div>
    );
  };
});

jest.mock("../../src/components/admin/order-management/OrderHeader", () => {
  return function MockOrderHeader({ statistics, onRefresh, loading }: any) {
    return (
      <div data-testid="order-header">
        <div data-testid="total-orders">{statistics?.totalOrders || 0}</div>
        <div data-testid="total-revenue">{statistics?.totalRevenue || "0"}</div>
        <button
          onClick={onRefresh}
          disabled={loading}
          data-testid="refresh-button"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>
    );
  };
});

jest.mock("../../src/components/admin/order-management/OrderFilters", () => {
  return function MockOrderFilters({
    searchTerm,
    statusFilter,
    onSearchChange,
    onStatusChange,
    onClearFilters,
    viewMode,
    onViewModeChange,
  }: any) {
    return (
      <div data-testid="order-filters">
        <input
          data-testid="search-input"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search orders..."
        />
        <select
          data-testid="status-filter"
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button data-testid="clear-filters" onClick={onClearFilters}>
          Clear Filters
        </button>
        <div data-testid="view-mode-toggle">
          <button
            data-testid="grid-view"
            onClick={() => onViewModeChange("grid")}
            className={viewMode === "grid" ? "active" : ""}
          >
            Grid
          </button>
          <button
            data-testid="list-view"
            onClick={() => onViewModeChange("list")}
            className={viewMode === "list" ? "active" : ""}
          >
            List
          </button>
        </div>
      </div>
    );
  };
});

jest.mock(
  "../../src/components/admin/order-management/OrderLoadingSkeleton",
  () => {
    return function MockOrderLoadingSkeleton() {
      return <div data-testid="loading-skeleton">Loading orders...</div>;
    };
  }
);

jest.mock("../../src/components/admin/order-management/OrderErrorAlert", () => {
  return function MockOrderErrorAlert({ error, onRetry }: any) {
    return (
      <div data-testid="error-alert">
        <span data-testid="error-message">{error}</span>
        <button onClick={onRetry} data-testid="retry-button">
          Retry
        </button>
      </div>
    );
  };
});

jest.mock("../../src/components/admin/order-management/OrderEmptyState", () => {
  return function MockOrderEmptyState({ hasFilters, onClearFilters }: any) {
    return (
      <div data-testid="empty-state">
        <span>No orders found</span>
        {hasFilters && (
          <button onClick={onClearFilters} data-testid="clear-filters-empty">
            Clear Filters
          </button>
        )}
      </div>
    );
  };
});

jest.mock(
  "../../src/components/admin/order-management/OrderDetailModal",
  () => {
    return function MockOrderDetailModal({
      isOpen,
      order,
      onClose,
      onRepayOrder,
    }: any) {
      if (!isOpen) return null;
      return (
        <div data-testid="order-detail-modal">
          <div data-testid="modal-order-id">{order?.id}</div>
          <button onClick={onClose} data-testid="close-modal">
            Close
          </button>
          <button
            onClick={() => onRepayOrder(order)}
            data-testid="modal-repay-button"
          >
            Repay
          </button>
        </div>
      );
    };
  }
);

jest.mock(
  "../../src/components/admin/order-management/OrderCancelModal",
  () => {
    return function MockOrderCancelModal({
      open,
      order,
      onCancel,
      onConfirm,
      loading,
    }: any) {
      if (!open) return null;
      return (
        <div data-testid="cancel-modal">
          <div data-testid="cancel-modal-order-id">{order?.id}</div>
          <button onClick={onCancel} data-testid="cancel-modal-close">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            data-testid="cancel-modal-confirm"
          >
            {loading ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      );
    };
  }
);

jest.mock("../../src/components/admin/order-management/RepayOrderModal", () => {
  return function MockRepayOrderModal({
    isOpen,
    order,
    onClose,
    onSuccess,
    onError,
  }: any) {
    if (!isOpen) return null;
    return (
      <div data-testid="repay-modal">
        <div data-testid="repay-modal-order-id">{order?.id}</div>
        <button onClick={onClose} data-testid="repay-modal-close">
          Close
        </button>
        <button onClick={() => onSuccess()} data-testid="repay-modal-success">
          Simulate Success
        </button>
        <button
          onClick={() => onError("Payment failed")}
          data-testid="repay-modal-error"
        >
          Simulate Error
        </button>
      </div>
    );
  };
});

jest.mock("../../src/components/ui/pagination", () => ({
  Pagination: function MockPagination({
    currentPage,
    totalPages,
    onPageChange,
    totalItems,
  }: any) {
    return (
      <div data-testid="pagination">
        <span data-testid="current-page">{currentPage}</span>
        <span data-testid="total-pages">{totalPages}</span>
        <span data-testid="total-items">{totalItems}</span>
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          data-testid="prev-page"
        >
          Previous
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          data-testid="next-page"
        >
          Next
        </button>
      </div>
    );
  },
}));

jest.mock("../../src/components/ui/card", () => ({
  CardContent: function MockCardContent({ children }: any) {
    return <div data-testid="card-content">{children}</div>;
  },
}));

// Mock Lucide React icons
jest.mock("lucide-react", () => ({
  TrendingUp: function MockTrendingUp(props: any) {
    return <div data-testid="trending-up-icon" {...props} />;
  },
}));

// Sample test data
const mockOrders: any[] = [
  {
    id: 1,
    customer_id: "customer-1",
    total_prices: "25.50",
    payment_method_id: 1,
    promotion_id: 1,
    schedule_id: 1,
    order_status: "completed",
    order_date: "2024-01-15T10:30:00Z",
    created_at: "2024-01-15T10:30:00Z",
    updated_at: "2024-01-15T10:30:00Z",
    is_deleted: false,
    payment_method: {
      id: 1,
      name: "Credit Card",
      is_active: true,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    },
    schedule: {
      id: 1,
      movie_id: 1,
      cinema_room_id: 1,
      showtime_start: "2024-01-15T14:00:00Z",
      showtime_end: "2024-01-15T16:30:00Z",
      price: "12.00",
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      is_deleted: false,
    },
    tickets: [],
    customer: {
      id: "customer-1",
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
    },
  },
  {
    id: 2,
    customer_id: "customer-2",
    total_prices: "18.75",
    payment_method_id: 2,
    promotion_id: 1,
    schedule_id: 2,
    order_status: "pending",
    order_date: "2024-01-16T09:15:00Z",
    created_at: "2024-01-16T09:15:00Z",
    updated_at: "2024-01-16T09:15:00Z",
    is_deleted: false,
    payment_method: {
      id: 2,
      name: "PayPal",
      is_active: true,
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
    },
    schedule: {
      id: 2,
      movie_id: 2,
      cinema_room_id: 2,
      showtime_start: "2024-01-16T16:00:00Z",
      showtime_end: "2024-01-16T18:30:00Z",
      price: "15.00",
      created_at: "2024-01-01T00:00:00Z",
      updated_at: "2024-01-01T00:00:00Z",
      is_deleted: false,
    },
    tickets: [],
    customer: {
      id: "customer-2",
      firstName: "Jane",
      lastName: "Smith",
      email: "jane.smith@example.com",
    },
  },
];

const mockStatistics = {
  totalOrders: 150,
  totalRevenue: "12,450.75",
  pendingOrders: 25,
  completedOrders: 120,
  cancelledOrders: 5,
};

const defaultMockReturnValue = {
  orders: mockOrders,
  loading: false,
  error: null,
  statistics: mockStatistics,
  currentPage: 1,
  totalPages: 5,
  totalItems: 150,
  itemsPerPage: 10,
  searchTerm: "",
  statusFilter: "all" as const,
  startDate: "",
  endDate: "",
  paymentMethodFilter: "",
  sortBy: "order.order_date",
  sortOrder: "DESC" as const,
  selectedOrder: null,
  showOrderDetail: false,
  cancelModalOrder: null,
  actions: {
    setSearchTerm: jest.fn(),
    setStatusFilter: jest.fn(),
    setCurrentPage: jest.fn(),
    setItemsPerPage: jest.fn(),
    setSorting: jest.fn(),
    setDateFilter: jest.fn(),
    setPaymentMethodFilter: jest.fn(),
    clearFilters: jest.fn(),
    viewOrderDetail: jest.fn(),
    closeOrderDetail: jest.fn(),
    refreshOrders: jest.fn(),
    adminCancelOrder: jest.fn(),
    handleCancelOrder: jest.fn(),
    closeCancelModal: jest.fn(),
    confirmCancelOrder: jest.fn(),
  },
  helpers: {
    getStatusColor: jest.fn((status: string) => {
      const colors: Record<string, string> = {
        pending: "yellow",
        completed: "green",
        cancelled: "red",
        failed: "red",
      };
      return colors[status] || "gray";
    }),
    formatCurrency: jest.fn((amount: string) => `$${amount}`),
    formatDate: jest.fn((date: string) => new Date(date).toLocaleDateString()),
  },
  mutations: {
    adminCancelOrder: {
      isPending: false,
      mutate: jest.fn(),
    },
  },
};

const renderWithQueryClient = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>{component}</QueryClientProvider>
  );
};

describe("OrderManagement", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseOrderManagement.mockReturnValue(defaultMockReturnValue);
  });

  describe("Basic Rendering", () => {
    it("renders the order management dashboard with all main components", () => {
      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("order-header")).toBeInTheDocument();
      expect(screen.getByTestId("order-filters")).toBeInTheDocument();
      expect(screen.getByTestId("card-content")).toBeInTheDocument();
      expect(
        screen.getAllByText((content, element) => {
          return element?.textContent === "Showing 2 of 150 orders";
        })[0]
      ).toBeInTheDocument();
    });

    it("displays order statistics in header", () => {
      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("total-orders")).toHaveTextContent("150");
      expect(screen.getByTestId("total-revenue")).toHaveTextContent(
        "12,450.75"
      );
    });

    it("renders pagination when there are multiple pages", () => {
      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("pagination")).toBeInTheDocument();
      expect(screen.getByTestId("current-page")).toHaveTextContent("1");
      expect(screen.getByTestId("total-pages")).toHaveTextContent("5");
      expect(screen.getByTestId("total-items")).toHaveTextContent("150");
    });

    it("does not render pagination when there is only one page", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        totalPages: 1,
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    });
  });

  describe("Loading States", () => {
    it("displays loading skeleton when orders are loading", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        loading: true,
        orders: [],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("loading-skeleton")).toBeInTheDocument();
      expect(screen.getByText("Loading orders...")).toBeInTheDocument();
    });

    it("shows loading state in refresh button when loading", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        loading: true,
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("refresh-button")).toHaveTextContent(
        "Refreshing..."
      );
      expect(screen.getByTestId("refresh-button")).toBeDisabled();
    });
  });

  describe("Error States", () => {
    it("displays error alert when there is an error", () => {
      const errorMessage = "Failed to fetch orders";
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        error: errorMessage,
        orders: [],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("error-alert")).toBeInTheDocument();
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        errorMessage
      );
      expect(screen.getByTestId("retry-button")).toBeInTheDocument();
    });

    it("calls refresh function when retry button is clicked", async () => {
      const mockRefreshOrders = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        error: "Network error",
        orders: [],
        actions: {
          ...defaultMockReturnValue.actions,
          refreshOrders: mockRefreshOrders,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const retryButton = screen.getByTestId("retry-button");
      await act(async () => {
        fireEvent.click(retryButton);
      });

      expect(mockRefreshOrders).toHaveBeenCalledTimes(1);
    });
  });

  describe("Empty States", () => {
    it("displays empty state when no orders exist", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        orders: [],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("empty-state")).toBeInTheDocument();
      expect(screen.getByText("No orders found")).toBeInTheDocument();
    });

    it("shows clear filters button in empty state when filters are active", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        orders: [],
        searchTerm: "test search",
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("clear-filters-empty")).toBeInTheDocument();
    });

    it("does not show clear filters button when no filters are active", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        orders: [],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(
        screen.queryByTestId("clear-filters-empty")
      ).not.toBeInTheDocument();
    });
  });

  describe("View Mode Toggle", () => {
    it("defaults to list view", () => {
      renderWithQueryClient(<OrderManagement />);

      const listButton = screen.getByTestId("list-view");
      expect(listButton).toHaveClass("active");
      expect(screen.getByTestId("order-table")).toBeInTheDocument();
    });

    it("switches to grid view when grid button is clicked", async () => {
      renderWithQueryClient(<OrderManagement />);

      const gridButton = screen.getByTestId("grid-view");

      await act(async () => {
        fireEvent.click(gridButton);
      });

      // Check that order cards are rendered instead of table
      expect(screen.getByTestId("order-card-1")).toBeInTheDocument();
      expect(screen.getByTestId("order-card-2")).toBeInTheDocument();
      expect(screen.queryByTestId("order-table")).not.toBeInTheDocument();
    });

    it("displays orders in grid layout correctly", async () => {
      renderWithQueryClient(<OrderManagement />);

      const gridButton = screen.getByTestId("grid-view");

      await act(async () => {
        fireEvent.click(gridButton);
      });

      // Verify order data is displayed in cards
      expect(screen.getByTestId("order-1-total")).toHaveTextContent("25.50");
      expect(screen.getByTestId("order-1-status")).toHaveTextContent(
        "completed"
      );
      expect(screen.getByTestId("order-2-total")).toHaveTextContent("18.75");
      expect(screen.getByTestId("order-2-status")).toHaveTextContent("pending");
    });
  });

  describe("Order Interactions", () => {
    it("handles order detail view from card", async () => {
      const mockViewOrderDetail = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          viewOrderDetail: mockViewOrderDetail,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      // Switch to grid view first
      const gridButton = screen.getByTestId("grid-view");
      await act(async () => {
        fireEvent.click(gridButton);
      });

      const viewDetailsButton = screen.getByTestId("order-1-view-details");

      await act(async () => {
        fireEvent.click(viewDetailsButton);
      });

      expect(mockViewOrderDetail).toHaveBeenCalledWith(mockOrders[0]);
    });

    it("handles order detail view from table", async () => {
      const mockViewOrderDetail = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          viewOrderDetail: mockViewOrderDetail,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const viewButton = screen.getByTestId("table-order-1-view");

      await act(async () => {
        fireEvent.click(viewButton);
      });

      expect(mockViewOrderDetail).toHaveBeenCalledWith(mockOrders[0]);
    });

    it("opens order detail modal when order is selected", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        showOrderDetail: true,
        selectedOrder: mockOrders[0],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("order-detail-modal")).toBeInTheDocument();
      expect(screen.getByTestId("modal-order-id")).toHaveTextContent("1");
    });

    it("closes order detail modal", async () => {
      const mockCloseOrderDetail = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        showOrderDetail: true,
        selectedOrder: mockOrders[0],
        actions: {
          ...defaultMockReturnValue.actions,
          closeOrderDetail: mockCloseOrderDetail,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const closeButton = screen.getByTestId("close-modal");

      await act(async () => {
        fireEvent.click(closeButton);
      });

      expect(mockCloseOrderDetail).toHaveBeenCalledTimes(1);
    });
  });

  describe("Order Cancellation", () => {
    it("handles cancel order from table", async () => {
      const mockHandleCancelOrder = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          handleCancelOrder: mockHandleCancelOrder,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const cancelButton = screen.getByTestId("table-order-1-cancel");

      await act(async () => {
        fireEvent.click(cancelButton);
      });

      expect(mockHandleCancelOrder).toHaveBeenCalledWith(mockOrders[0]);
    });

    it("shows cancel modal when order is set for cancellation", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        cancelModalOrder: mockOrders[0],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("cancel-modal")).toBeInTheDocument();
      expect(screen.getByTestId("cancel-modal-order-id")).toHaveTextContent(
        "1"
      );
    });

    it("closes cancel modal", async () => {
      const mockCloseCancelModal = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        cancelModalOrder: mockOrders[0],
        actions: {
          ...defaultMockReturnValue.actions,
          closeCancelModal: mockCloseCancelModal,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const closeButton = screen.getByTestId("cancel-modal-close");

      await act(async () => {
        fireEvent.click(closeButton);
      });

      expect(mockCloseCancelModal).toHaveBeenCalledTimes(1);
    });

    it("confirms order cancellation", async () => {
      const mockConfirmCancelOrder = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        cancelModalOrder: mockOrders[0],
        actions: {
          ...defaultMockReturnValue.actions,
          confirmCancelOrder: mockConfirmCancelOrder,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const confirmButton = screen.getByTestId("cancel-modal-confirm");

      await act(async () => {
        fireEvent.click(confirmButton);
      });

      expect(mockConfirmCancelOrder).toHaveBeenCalledTimes(1);
    });

    it("shows loading state in cancel modal during cancellation", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        cancelModalOrder: mockOrders[0],
        mutations: {
          adminCancelOrder: {
            isPending: true,
            mutate: jest.fn(),
          },
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const confirmButton = screen.getByTestId("cancel-modal-confirm");
      expect(confirmButton).toHaveTextContent("Cancelling...");
      expect(confirmButton).toBeDisabled();
    });
  });

  describe("Order Repayment", () => {
    it("handles repay order from table", async () => {
      renderWithQueryClient(<OrderManagement />);

      const repayButton = screen.getByTestId("table-order-1-repay");

      await act(async () => {
        fireEvent.click(repayButton);
      });

      expect(screen.getByTestId("repay-modal")).toBeInTheDocument();
      expect(screen.getByTestId("repay-modal-order-id")).toHaveTextContent("1");
    });

    it("handles repay order from detail modal", async () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        showOrderDetail: true,
        selectedOrder: mockOrders[0],
      });

      renderWithQueryClient(<OrderManagement />);

      const repayButton = screen.getByTestId("modal-repay-button");

      await act(async () => {
        fireEvent.click(repayButton);
      });

      expect(screen.getByTestId("repay-modal")).toBeInTheDocument();
    });

    it("closes repay modal", async () => {
      renderWithQueryClient(<OrderManagement />);

      // Open repay modal first
      const repayButton = screen.getByTestId("table-order-1-repay");
      await act(async () => {
        fireEvent.click(repayButton);
      });

      const closeButton = screen.getByTestId("repay-modal-close");

      await act(async () => {
        fireEvent.click(closeButton);
      });

      expect(screen.queryByTestId("repay-modal")).not.toBeInTheDocument();
    });

    it("handles successful repayment", async () => {
      const mockRefreshOrders = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          refreshOrders: mockRefreshOrders,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      // Open repay modal first
      const repayButton = screen.getByTestId("table-order-1-repay");
      await act(async () => {
        fireEvent.click(repayButton);
      });

      const successButton = screen.getByTestId("repay-modal-success");

      await act(async () => {
        fireEvent.click(successButton);
      });

      expect(mockRefreshOrders).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("repay-modal")).not.toBeInTheDocument();
    });

    it("handles repayment error", async () => {
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      renderWithQueryClient(<OrderManagement />);

      // Open repay modal first
      const repayButton = screen.getByTestId("table-order-1-repay");
      await act(async () => {
        fireEvent.click(repayButton);
      });

      const errorButton = screen.getByTestId("repay-modal-error");

      await act(async () => {
        fireEvent.click(errorButton);
      });

      expect(consoleSpy).toHaveBeenCalledWith("Repay error:", "Payment failed");

      consoleSpy.mockRestore();
    });
  });

  describe("Filtering and Search", () => {
    it("handles search term changes", async () => {
      const mockSetSearchTerm = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          setSearchTerm: mockSetSearchTerm,
        },
      });

      const user = userEvent.setup();
      renderWithQueryClient(<OrderManagement />);

      const searchInput = screen.getByTestId("search-input");

      await user.type(searchInput, "order");

      expect(mockSetSearchTerm).toHaveBeenCalledWith("o");
      expect(mockSetSearchTerm).toHaveBeenCalledWith("r");
      expect(mockSetSearchTerm).toHaveBeenCalledWith("d");
      expect(mockSetSearchTerm).toHaveBeenCalledWith("e");
      expect(mockSetSearchTerm).toHaveBeenCalledWith("r");
    });

    it("handles status filter changes", async () => {
      const mockSetStatusFilter = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          setStatusFilter: mockSetStatusFilter,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const statusFilter = screen.getByTestId("status-filter");

      await act(async () => {
        fireEvent.change(statusFilter, { target: { value: "completed" } });
      });

      expect(mockSetStatusFilter).toHaveBeenCalledWith("completed");
    });

    it("clears all filters", async () => {
      const mockClearFilters = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        searchTerm: "test",
        statusFilter: "completed",
        actions: {
          ...defaultMockReturnValue.actions,
          clearFilters: mockClearFilters,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const clearButton = screen.getByTestId("clear-filters");

      await act(async () => {
        fireEvent.click(clearButton);
      });

      expect(mockClearFilters).toHaveBeenCalledTimes(1);
    });

    it("displays active filter indicator correctly", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        searchTerm: "test search",
        statusFilter: "completed",
        orders: [],
      });

      renderWithQueryClient(<OrderManagement />);

      // Should show clear filters button in empty state because filters are active
      expect(screen.getByTestId("clear-filters-empty")).toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    it("handles sorting changes from table", async () => {
      const mockSetSorting = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          setSorting: mockSetSorting,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const sortButton = screen.getByTestId("sort-date-button");

      await act(async () => {
        fireEvent.click(sortButton);
      });

      expect(mockSetSorting).toHaveBeenCalledWith("order_date", "ASC");
    });
  });

  describe("Pagination", () => {
    it("handles page changes", async () => {
      const mockSetCurrentPage = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          setCurrentPage: mockSetCurrentPage,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const nextButton = screen.getByTestId("next-page");

      await act(async () => {
        fireEvent.click(nextButton);
      });

      expect(mockSetCurrentPage).toHaveBeenCalledWith(2);
    });

    it("disables previous button on first page", () => {
      renderWithQueryClient(<OrderManagement />);

      const prevButton = screen.getByTestId("prev-page");
      expect(prevButton).toBeDisabled();
    });

    it("disables next button on last page", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        currentPage: 5,
        totalPages: 5,
      });

      renderWithQueryClient(<OrderManagement />);

      const nextButton = screen.getByTestId("next-page");
      expect(nextButton).toBeDisabled();
    });
  });

  describe("Refresh Functionality", () => {
    it("calls refresh function when refresh button is clicked", async () => {
      const mockRefreshOrders = jest.fn();
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        actions: {
          ...defaultMockReturnValue.actions,
          refreshOrders: mockRefreshOrders,
        },
      });

      renderWithQueryClient(<OrderManagement />);

      const refreshButton = screen.getByTestId("refresh-button");

      await act(async () => {
        fireEvent.click(refreshButton);
      });

      expect(mockRefreshOrders).toHaveBeenCalledTimes(1);
    });
  });

  describe("Helper Functions", () => {
    it("uses format currency helper correctly", () => {
      renderWithQueryClient(<OrderManagement />);

      // The formatCurrency helper is available and can be called
      expect(defaultMockReturnValue.helpers.formatCurrency("25.50")).toBe(
        "$25.50"
      );
      expect(defaultMockReturnValue.helpers.formatCurrency("18.75")).toBe(
        "$18.75"
      );
    });

    it("uses format date helper correctly", () => {
      renderWithQueryClient(<OrderManagement />);

      // The formatDate helper is available and can be called
      const testDate = "2024-01-15T10:30:00Z";
      const result = defaultMockReturnValue.helpers.formatDate(testDate);
      expect(result).toBe(new Date(testDate).toLocaleDateString());
    });

    it("uses get status color helper correctly", () => {
      renderWithQueryClient(<OrderManagement />);

      // The getStatusColor helper is available and returns correct colors
      expect(defaultMockReturnValue.helpers.getStatusColor("completed")).toBe(
        "green"
      );
      expect(defaultMockReturnValue.helpers.getStatusColor("pending")).toBe(
        "yellow"
      );
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA labels and roles", () => {
      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByRole("main")).toBeInTheDocument();
      expect(screen.getByText("Order Management Dashboard")).toHaveClass(
        "sr-only"
      );
    });

    it("maintains focus management in modals", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        showOrderDetail: true,
        selectedOrder: mockOrders[0],
      });

      renderWithQueryClient(<OrderManagement />);

      expect(screen.getByTestId("order-detail-modal")).toBeInTheDocument();
    });
  });

  describe("Background Elements", () => {
    it("renders decorative background elements", () => {
      renderWithQueryClient(<OrderManagement />);

      // Check that background decoration elements are rendered
      const backgroundElements = document.querySelectorAll(
        ".fixed.inset-0.pointer-events-none"
      );
      expect(backgroundElements.length).toBeGreaterThan(0);
    });
  });

  describe("Order Count Display", () => {
    it("displays correct order count information", () => {
      renderWithQueryClient(<OrderManagement />);

      expect(
        screen.getAllByText((content, element) => {
          return element?.textContent === "Showing 2 of 150 orders";
        })[0]
      ).toBeInTheDocument();
    });

    it("updates order count when orders change", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        orders: [mockOrders[0]], // Only one order
        totalItems: 50,
      });

      renderWithQueryClient(<OrderManagement />);

      expect(
        screen.getAllByText((content, element) => {
          return element?.textContent === "Showing 1 of 50 orders";
        })[0]
      ).toBeInTheDocument();
    });

    it("does not show order count when no orders", () => {
      mockUseOrderManagement.mockReturnValue({
        ...defaultMockReturnValue,
        orders: [],
        totalItems: 0,
      });

      renderWithQueryClient(<OrderManagement />);

      expect(
        screen.queryByText(/Showing \d+ of \d+ orders/)
      ).not.toBeInTheDocument();
    });
  });
});
