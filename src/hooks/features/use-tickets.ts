import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ticketsApi,
  TicketFilters,
  BackendTicket,
  TicketsResponse,
} from "@/api/modules/tickets";
import { Ticket } from "@/api/types";

export interface TicketManagementState {
  tickets: Ticket[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  statusFilter: "all" | "valid" | "used";
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  totalItems: number;
  startDate: string;
  endDate: string;
  selectedTicket: Ticket | null;
  showPrintModal: boolean;
}

// Transform BackendTicket to Ticket
const transformBackendTicket = (backendTicket: BackendTicket): Ticket => {
  const schedule = backendTicket.schedule || {};
  const movie = (schedule as any).movie || {};
  const seat = backendTicket.seat || {};

  return {
    id: backendTicket.id,
    movieTitle: (movie as any).name || "Unknown Movie",
    theaterName: (schedule as any).cinemaRoom?.name || "Unknown Theater",
    showtime: new Date((schedule as any).start_movie_time || new Date()),
    seatNumber:
      (seat as any).id ||
      `${(seat as any).seat_row}${(seat as any).seat_column}`,
    status: backendTicket.is_used ? "used" : "valid",
    issuedAt: new Date(),
    validUntil: new Date((schedule as any).end_movie_time || new Date()),
    seatType: backendTicket.seat_type
      ? {
          id: String(backendTicket.seat_type.id),
          name: backendTicket.seat_type.name,
          basePrice: 0,
          description: backendTicket.seat_type.name,
        }
      : undefined,
    ticketType: undefined,
  };
};

// Basic hook for simple ticket queries
export function useTickets(filters: TicketFilters = {}) {
  return useQuery({
    queryKey: ["tickets", filters],
    queryFn: () => ticketsApi.getAll(filters),
    retry: 3,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

// Helper hook for user tickets
export function useUserTickets(userId: string, filters: TicketFilters = {}) {
  return useQuery({
    queryKey: ["user-tickets", userId, filters],
    queryFn: () => ticketsApi.getUserTickets(userId, filters),
    retry: 3,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!userId,
  });
}

// Helper hook to get ticket statistics
export function useTicketStats() {
  return useQuery({
    queryKey: ["ticket-stats"],
    queryFn: () => ticketsApi.getAll({ limit: 1 }),
    retry: 3,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    select: (data: TicketsResponse) => ({
      totalValid: data.totalValid,
      totalUsed: data.totalUsed,
      totalRevenue: data.totalRevenue,
      total: data.total,
    }),
  });
}

// Comprehensive management hook for ticket management interface
export const useTicketManagement = () => {
  const [state, setState] = useState<TicketManagementState>({
    tickets: [],
    loading: false,
    error: null,
    searchTerm: "",
    statusFilter: "all",
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 0,
    totalItems: 0,
    startDate: "",
    endDate: "",
    selectedTicket: null,
    showPrintModal: false,
  });

  // Build filters for API call
  const buildFilters = useCallback(
    (): TicketFilters => ({
      page: state.currentPage,
      limit: state.itemsPerPage,
      is_used: state.statusFilter === "used" ? true : state.statusFilter === "valid" ? false : undefined,
      search: state.searchTerm || undefined,
      startDate: state.startDate || undefined,
      endDate: state.endDate || undefined,
    }),
    [
      state.currentPage,
      state.itemsPerPage,
      state.statusFilter,
      state.searchTerm,
      state.startDate,
      state.endDate,
    ]
  );

  // Fetch tickets with React Query
  const {
    data: ticketsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tickets", buildFilters()],
    queryFn: () => ticketsApi.getAll(buildFilters()),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });

  // Update state when data changes
  useEffect(() => {
    if (ticketsResponse) {
      setState((prev) => ({
        ...prev,
        tickets: ticketsResponse.data.map(transformBackendTicket),
        totalPages: ticketsResponse.totalPages || 0,
        totalItems: ticketsResponse.total || 0,
        loading: false,
        error: null,
      }));
    }
  }, [ticketsResponse]);

  // Update loading state
  useEffect(() => {
    setState((prev) => ({ ...prev, loading: isLoading }));
  }, [isLoading]);

  // Update error state
  useEffect(() => {
    if (error) {
      setState((prev) => ({
        ...prev,
        error: error.message || "Failed to fetch tickets",
      }));
      console.error("Failed to fetch tickets:", error);
    }
  }, [error]);

  // Actions
  const setSearchTerm = useCallback((searchTerm: string) => {
    setState((prev) => ({ ...prev, searchTerm, currentPage: 1 }));
  }, []);

  const setStatusFilter = useCallback((status: "all" | "valid" | "used") => {
    setState((prev) => ({ ...prev, statusFilter: status, currentPage: 1 }));
  }, []);

  const setCurrentPage = useCallback((page: number) => {
    setState((prev) => ({ ...prev, currentPage: page }));
  }, []);

  const setItemsPerPage = useCallback((itemsPerPage: number) => {
    setState((prev) => ({ ...prev, itemsPerPage, currentPage: 1 }));
  }, []);

  const setDateFilter = useCallback((startDate: string, endDate: string) => {
    setState((prev) => ({ ...prev, startDate, endDate, currentPage: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      searchTerm: "",
      statusFilter: "all",
      startDate: "",
      endDate: "",
      currentPage: 1,
    }));
  }, []);

  const viewTicketDetail = useCallback((ticket: Ticket) => {
    setState((prev) => ({
      ...prev,
      selectedTicket: ticket,
      showPrintModal: true,
    }));
  }, []);

  const closeTicketDetail = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedTicket: null,
      showPrintModal: false,
    }));
  }, []);

  const refreshTickets = useCallback(() => {
    refetch();
  }, [refetch]);

  // Statistics calculations - Using real totals from backend response
  const statistics = {
    total: ticketsResponse?.total || 0,
    valid: ticketsResponse?.totalValid || 0,
    used: ticketsResponse?.totalUsed || 0,
    totalRevenue: ticketsResponse?.totalRevenue || 0,
  };

  return {
    ...state,
    statistics,
    actions: {
      setSearchTerm,
      setStatusFilter,
      setCurrentPage,
      setItemsPerPage,
      setDateFilter,
      clearFilters,
      viewTicketDetail,
      closeTicketDetail,
      refreshTickets,
    },
  };
};
