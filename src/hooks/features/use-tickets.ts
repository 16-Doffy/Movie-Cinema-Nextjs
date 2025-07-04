import { useQuery } from "@tanstack/react-query";
import {
  ticketsApi,
  TicketFilters,
  TicketsResponse,
} from "@/api/modules/tickets";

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
