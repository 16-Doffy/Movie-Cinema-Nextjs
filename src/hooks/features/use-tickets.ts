import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ticketsApi,
  TicketFilters,
  BackendTicket,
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

// Transform BackendTicket to Ticket - Updated for new backend structure
const transformBackendTicket = (backendTicket: BackendTicket): Ticket => {
  const schedule = backendTicket.schedule;
  const movie = schedule?.movie;
  const seat = backendTicket.seat;
  const seatType = backendTicket.seat_type;
  const ticketType = backendTicket.ticketType;

  return {
    id: backendTicket.id,
    movieTitle: movie?.name || "Unknown Movie",
    theaterName: schedule?.cinemaRoom?.name || "Unknown Theater",
    showtime: new Date(schedule?.start_movie_time || new Date()),
    seatNumber: seat?.id || `${seat?.row || ""}${seat?.column || ""}`,
    status: backendTicket.is_used ? "used" : "valid",
    issuedAt: new Date(),
    validUntil: new Date(schedule?.end_movie_time || new Date()),
    seatType: seatType?.id
      ? {
          id: String(seatType.id),
          name: seatType.name,
          basePrice: 0,
          description: seatType.name,
        }
      : undefined,
    ticketType: ticketType?.id
      ? {
          id: Number(ticketType.id),
          name: ticketType.name,
        }
      : undefined,
  };
};

// Note: Basic hooks removed to avoid unnecessary API calls
// All ticket management functionality is now handled by useTicketManagement hook
// which includes tickets data, pagination, filtering, and statistics in a single fetch

// For user tickets, create a separate specialized hook when needed:
// export function useUserTickets(filters: TicketFilters = {}) {
//   return useQuery({
//     queryKey: ["user-tickets", filters],
//     queryFn: () => ticketsApi.getUserTickets(filters),
//     retry: 3,
//     staleTime: 5 * 60 * 1000,
//     gcTime: 10 * 60 * 1000,
//   });
// }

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

  // Track previous total for conditional re-rendering
  const previousTotalRef = useRef(0);

  // Build filters for API call - Updated to use 'take' instead of 'limit'
  const buildFilters = useCallback(
    (): TicketFilters => ({
      page: state.currentPage,
      take: state.itemsPerPage, // Changed from 'limit' to 'take'
      is_used:
        state.statusFilter === "used"
          ? true
          : state.statusFilter === "valid"
          ? false
          : undefined,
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

  // Fetch tickets with React Query - Updated to use getAllAdmin
  const {
    data: ticketsResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tickets", buildFilters()],
    queryFn: () => ticketsApi.getAllAdmin(buildFilters()),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });

  // Update state when data changes
  useEffect(() => {
    if (ticketsResponse) {
      setState((prev) => ({
        ...prev,
        tickets: ticketsResponse.data.map(transformBackendTicket),
        totalPages: ticketsResponse.meta.totalPages || 0,
        totalItems: ticketsResponse.meta.total || 0,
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

  // Memoized statistics that only update when current total is smaller than new total
  const statistics = useMemo(() => {
    if (!ticketsResponse) {
      return {
        totalValid: 0,
        totalUsed: 0,
        totalRevenue: 0,
        total: 0,
      };
    }

    const newTotal = ticketsResponse.meta.total || 0;

    // Only update if current total is smaller than new total
    // This prevents unnecessary re-renders when numbers haven't increased
    if (previousTotalRef.current < newTotal) {
      previousTotalRef.current = newTotal;
      return {
        totalValid: ticketsResponse.meta.totalAvailable || 0,
        totalUsed: ticketsResponse.meta.totalUsedActive || 0,
        totalRevenue: ticketsResponse.meta.revenue || 0,
        total: newTotal,
      };
    }

    // Return previous values to prevent re-render
    return {
      totalValid:
        previousTotalRef.current > 0
          ? ticketsResponse.meta.totalAvailable || 0
          : 0,
      totalUsed:
        previousTotalRef.current > 0
          ? ticketsResponse.meta.totalUsedActive || 0
          : 0,
      totalRevenue:
        previousTotalRef.current > 0 ? ticketsResponse.meta.revenue || 0 : 0,
      total: previousTotalRef.current,
    };
  }, [ticketsResponse]);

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
