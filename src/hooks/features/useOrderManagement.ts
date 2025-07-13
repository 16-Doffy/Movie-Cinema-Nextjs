import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ordersApi,
  OrderFilters,
  EnhancedOrder,
  OrderStatus,
  OrderStatusWithAll,
  CreateOrderDto,
} from "@/api/modules/orders";

export interface OrderManagementState {
  orders: EnhancedOrder[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: OrderStatusWithAll;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  totalItems: number;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  startDate: string;
  endDate: string;
  paymentMethodFilter: string;
  selectedOrder: EnhancedOrder | null;
  showOrderDetail: boolean;
}

export const useOrderManagement = () => {
  const queryClient = useQueryClient();
  const [state, setState] = useState<OrderManagementState>({
    orders: [],
    loading: false,
    error: null,
    searchTerm: "",
    statusFilter: "all",
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 0,
    totalItems: 0,
    sortBy: "order.order_date",
    sortOrder: "DESC",
    startDate: "",
    endDate: "",
    paymentMethodFilter: "",
    selectedOrder: null,
    showOrderDetail: false,
  });

  // Admin update order mutation
  const adminUpdateOrderMutation = useMutation({
    mutationFn: ({ orderId, orderData }: { orderId: number; orderData: CreateOrderDto }) =>
      ordersApi.adminUpdateOrder(orderId, orderData),
    onSuccess: (data) => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      // Redirect to payment URL if provided
      if (data.payUrl) {
        window.open(data.payUrl, '_blank');
      }
    },
    onError: (error) => {
      console.error("Failed to update order:", error);
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to update order",
      }));
    },
  });

  // Admin cancel order mutation
  const adminCancelOrderMutation = useMutation({
    mutationFn: (orderId: number) => ordersApi.adminCancelOrder(orderId),
    onSuccess: () => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      console.error("Failed to cancel order:", error);
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to cancel order",
      }));
    },
  });

  // Cancel modal state and logic (moved below mutation definitions)
  const [cancelModalOrder, setCancelModalOrder] = useState<EnhancedOrder | null>(null);

  // Open the cancel modal for a specific order
  const openCancelModal = useCallback((order: EnhancedOrder) => {
    setCancelModalOrder(order);
  }, []);

  // Close the cancel modal
  const closeCancelModal = useCallback(() => {
    setCancelModalOrder(null);
  }, []);

  // When user clicks cancel button in table, open the modal
  const handleCancelOrder = useCallback((order: EnhancedOrder) => {
    openCancelModal(order);
  }, [openCancelModal]);

  // When user confirms in modal, call mutation and close modal
  const confirmCancelOrder = useCallback(() => {
    if (cancelModalOrder) {
      adminCancelOrderMutation.mutate(cancelModalOrder.id, {
        onSettled: () => setCancelModalOrder(null),
      });
    }
  }, [cancelModalOrder, adminCancelOrderMutation]);

  // Build filters for API call
  const buildFilters = useCallback(
    (): OrderFilters => ({
      page: state.currentPage,
      take: state.itemsPerPage,
      status: state.statusFilter,
      search: state.searchTerm || undefined,
      startDate: state.startDate || undefined,
      endDate: state.endDate || undefined,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
      paymentMethod: state.paymentMethodFilter || undefined,
    }),
    [
      state.currentPage,
      state.itemsPerPage,
      state.statusFilter,
      state.searchTerm,
      state.startDate,
      state.endDate,
      state.sortBy,
      state.sortOrder,
      state.paymentMethodFilter,
    ]
  );

  // Fetch orders with React Query
  const {
    data: ordersResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["orders", buildFilters()],
    queryFn: () => ordersApi.getAllOrders(buildFilters()),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });

  // User process payment mutation
  const userProcessPaymentMutation = useMutation({
    mutationFn: ({ orderId, orderData }: { orderId: number; orderData: CreateOrderDto }) =>
      ordersApi.userProcessOrderPayment(orderId, orderData),
    onSuccess: (data) => {
      // Invalidate and refetch orders
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      // Redirect to payment URL if provided
      if (data.payUrl) {
        window.open(data.payUrl, '_blank');
      }
    },
    onError: (error) => {
      console.error("Failed to process payment:", error);
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to process payment",
      }));
    },
  });

  // Update state when data changes
  useEffect(() => {
    if (ordersResponse) {
      setState((prev) => ({
        ...prev,
        orders: ordersResponse.data || [],
        totalPages: ordersResponse.meta?.totalPages || 0,
        totalItems: ordersResponse.meta?.total || 0,
        loading: false,
        error: null,
      }));
    }
  }, [ordersResponse]);

  // Update loading state
  useEffect(() => {
    setState((prev) => ({ ...prev, loading: isLoading }));
  }, [isLoading]);

  // Update error state
  useEffect(() => {
    if (error) {
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to fetch orders",
      }));
      console.error("Failed to fetch orders:", error);
    }
  }, [error]);

  // Actions
  const setSearchTerm = useCallback((searchTerm: string) => {
    setState((prev) => ({ ...prev, searchTerm, currentPage: 1 }));
  }, []);

  const setStatusFilter = useCallback((status: OrderStatusWithAll) => {
    setState((prev) => ({ ...prev, statusFilter: status, currentPage: 1 }));
  }, []);

  const setCurrentPage = useCallback((page: number) => {
    setState((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const setItemsPerPage = useCallback((itemsPerPage: number) => {
    setState((prev) => ({ ...prev, itemsPerPage, currentPage: 1 }));
  }, []);

  const setSorting = useCallback(
    (sortBy: string, sortOrder: "ASC" | "DESC") => {
      setState((prev) => ({ ...prev, sortBy, sortOrder, currentPage: 1 }));
    },
    []
  );

  const setDateFilter = useCallback((startDate: string, endDate: string) => {
    setState((prev) => ({ ...prev, startDate, endDate, currentPage: 1 }));
  }, []);

  const setPaymentMethodFilter = useCallback((paymentMethod: string) => {
    setState((prev) => ({
      ...prev,
      paymentMethodFilter: paymentMethod,
      currentPage: 1,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      searchTerm: "",
      statusFilter: "all",
      startDate: "",
      endDate: "",
      paymentMethodFilter: "",
      currentPage: 1,
    }));
  }, []);

  const viewOrderDetail = useCallback((order: EnhancedOrder) => {
    // Use the existing order data instead of making another API call
    // The order data from /order/all already contains all necessary information
    setState((prev) => ({
      ...prev,
      selectedOrder: order,
      showOrderDetail: true,
    }));
  }, []);

  const closeOrderDetail = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedOrder: null,
      showOrderDetail: false,
    }));
  }, []);

  const refreshOrders = useCallback(() => {
    refetch();
  }, [refetch]);

  // Statistics calculations - Now using real totals from backend response
  const statistics = {
    totalOrders: state.totalItems, // This is the real total from server
    successOrders: ordersResponse?.meta?.totalSuccess || 0, // Real total from backend
    pendingOrders: ordersResponse?.meta?.totalPending || 0, // Real total from backend
    failedOrders: ordersResponse?.meta?.totalFailed || 0, // Real total from backend
    totalRevenue: ordersResponse?.meta?.revenue || 0, // Real total from backend
  };

  // Helper functions
  const getStatusColor = (status: string): string => {
    switch (status) {
      case "success":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatCurrency = (amount: string | number): string => {
    const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(numAmount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return {
    ...state,
    statistics,
    cancelModalOrder,
    actions: {
      setSearchTerm,
      setStatusFilter,
      setCurrentPage,
      setItemsPerPage,
      setSorting,
      setDateFilter,
      setPaymentMethodFilter,
      clearFilters,
      viewOrderDetail,
      closeOrderDetail,
      refreshOrders,
      // New order operations
      adminUpdateOrder: adminUpdateOrderMutation.mutate,
      adminCancelOrder: adminCancelOrderMutation.mutate,
      userProcessPayment: userProcessPaymentMutation.mutate,
      handleCancelOrder,
      openCancelModal,
      closeCancelModal,
      confirmCancelOrder,
    },
    mutations: {
      adminUpdateOrder: adminUpdateOrderMutation,
      adminCancelOrder: adminCancelOrderMutation,
      userProcessPayment: userProcessPaymentMutation,
    },
    helpers: {
      getStatusColor,
      formatCurrency,
      formatDate,
    },
  };
};
