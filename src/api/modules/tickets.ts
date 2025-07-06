import { Ticket } from "../types";
import { buildUrl, fetcher } from "../index";

// Based on backend ticket controller and DTOs
export interface TicketMarkUsedDto {
  ticketIds: string[];
}

export interface BackendTicket {
  id: string;
  status: boolean; // paid status
  is_used: boolean;
  seat?: {
    id: string;
    seat_row: string;
    seat_column: string;
  };
  seat_type?: {
    id: number;
    name: string;
  };
  schedule?: {
    start_movie_time: string;
    end_movie_time: string;
    movie?: {
      name: string;
    };
    cinemaRoom?: {
      name: string;
    };
  };
}

// Backend response structure
export interface TicketsResponse {
  data: BackendTicket[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  // Real totals from backend
  totalValid: number;
  totalUsed: number;
  totalRevenue?: number; // Optional for now since backend might not provide this
}

// Query parameters for ticket filtering
export interface TicketFilters {
  page?: number;
  limit?: number;
  is_used?: boolean;
  active?: boolean;
  search?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * API module để quản lý vé xem phim - Based on backend controller
 */
export const ticketsApi = {
  /**
   * Lấy danh sách tất cả vé (admin/employee only) - GET /ticket
   * @param filters Query parameters for filtering and pagination
   * @returns Danh sách vé với pagination
   */
  getAll: async (filters: TicketFilters = {}): Promise<TicketsResponse> => {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.limit) queryParams.append("limit", filters.limit.toString());
      if (filters.is_used !== undefined)
        queryParams.append("is_used", filters.is_used.toString());
      if (filters.active !== undefined)
        queryParams.append("active", filters.active.toString());
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);

      const queryString = queryParams.toString();
      const url = buildUrl(`/ticket${queryString ? `?${queryString}` : ""}`);

      const data = await fetcher(url);

      // Ensure we always return a valid response structure
      const response: TicketsResponse = {
        data: Array.isArray(data?.data) ? data.data : [],
        total: data?.total || 0,
        page: data?.page || 1,
        pageSize: data?.pageSize || 10,
        totalPages: data?.totalPages || 0,
        totalValid: data?.totalAvailable || 0, // Map backend totalAvailable to frontend totalValid
        totalUsed: data?.totalUsedActive || 0, // Map backend totalUsedActive to frontend totalUsed
        totalRevenue: data?.totalRevenue,
      };

      return response;
    } catch (error) {
      console.error("❌ Failed to fetch tickets:", error);
      // Return empty response structure on error
      return {
        data: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
        totalValid: 0,
        totalUsed: 0,
      };
    }
  },

  /**
   * Lấy thông tin chi tiết của một vé - GET /ticket/:id
   * @param id ID của vé
   * @returns Thông tin vé
   */
  getById: async (id: string): Promise<Ticket> => {
    return await fetcher(buildUrl(`/ticket/${id}`));
  },

  /**
   * Lấy danh sách vé của một người dùng - GET /ticket/user/:id
   * @param userId ID của người dùng
   * @param filters Query parameters for filtering and pagination
   * @returns Danh sách vé với pagination
   */
  getUserTickets: async (
    userId: string,
    filters: TicketFilters = {}
  ): Promise<TicketsResponse> => {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.limit) queryParams.append("limit", filters.limit.toString());
      if (filters.is_used !== undefined)
        queryParams.append("is_used", filters.is_used.toString());
      if (filters.active !== undefined)
        queryParams.append("active", filters.active.toString());
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);

      const queryString = queryParams.toString();
      const url = buildUrl(
        `/ticket/user/${userId}${queryString ? `?${queryString}` : ""}`
      );

      const data = await fetcher(url);

      // Ensure we always return a valid response structure
      return {
        data: Array.isArray(data?.data) ? data.data : [],
        total: data?.total || 0,
        page: data?.page || 1,
        pageSize: data?.pageSize || 10,
        totalPages: data?.totalPages || 0,
        totalValid: data?.totalAvailable || 0, // Map backend totalAvailable to frontend totalValid
        totalUsed: data?.totalUsedActive || 0, // Map backend totalUsedActive to frontend totalUsed
        totalRevenue: data?.totalRevenue,
      };
    } catch (error) {
      console.error("Failed to fetch user tickets:", error);
      return {
        data: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
        totalValid: 0,
        totalUsed: 0,
      };
    }
  },

  // Note: Booking tickets is handled through orders API, not tickets API
  // The ticket controller only handles reading tickets, not creating them

  // /**
  //  * Mark tickets as used (admin/employee only) - PATCH /ticket/tickets/mark-used
  //  * @param ticketIds Array of ticket IDs to mark as used
  //  * @returns Result message
  //  */
  // markTicketsAsUsed: async (ticketIds: string[]): Promise<{ message: string }> => {
  //   try {
  //     return await fetcher(buildUrl('/ticket/tickets/mark-used'), {
  //       method: 'PATCH',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({ ticketIds })
  //     });
  //   } catch (error) {
  //     handleApiError(error);
  //     throw error;
  //   }
  // },
};
