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
    row: string;
    column: string;
  };
  seat_type?: {
    id: number;
    name: string;
  };
  schedule?: {
    start_movie_time: string;
    end_movie_time: string;
    movie?: {
      id: string;
      name: string;
      duration: number;
      thumbnail: string;
    };
    version?: {
      id: string;
      name: string;
    };
    cinemaRoom?: {
      id: string;
      name: string;
    };
  };
  ticketType?: {
    id: string;
    name: string;
    audience_type: string;
  };
}

// Backend response structure
export interface TicketsResponse {
  data: BackendTicket[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    // Real totals from backend metadata
    totalAvailable?: number;
    totalUsedActive?: number;
    revenue?: number;
    [key: string]: any; // For any additional metadata
  };
}

// Query parameters for ticket filtering - Updated to match backend
export interface TicketFilters {
  page?: number;
  take?: number; // Changed from 'limit' to 'take' to match backend
  is_used?: boolean;
  active?: boolean;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * API module để quản lý vé xem phim - Updated for new backend endpoints
 */
export const ticketsApi = {
  /**
   * Lấy danh sách tất cả vé cho admin (admin/employee only) - GET /ticket/admin
   * @param filters Query parameters for filtering and pagination
   * @returns Danh sách vé với pagination
   */
  getAllAdmin: async (filters: TicketFilters = {}): Promise<TicketsResponse> => {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.take) queryParams.append("take", filters.take.toString());
      if (filters.is_used !== undefined)
        queryParams.append("is_used", filters.is_used.toString());
      if (filters.active !== undefined)
        queryParams.append("active", filters.active.toString());
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);
      if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);
      if (filters.sortOrder) queryParams.append("sortOrder", filters.sortOrder);

      const queryString = queryParams.toString();
      const url = buildUrl(`/ticket/admin${queryString ? `?${queryString}` : ""}`);

      const data = await fetcher(url);

      // Ensure we always return a valid response structure
      const response: TicketsResponse = {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
          totalAvailable: data?.meta?.totalAvailable || 0,
          totalUsedActive: data?.meta?.totalUsedActive || 0,
          revenue: data?.meta?.revenue,
        },
      };

      return response;
    } catch (error) {
      console.error("❌ Failed to fetch admin tickets:", error);
      // Return empty response structure on error
      return {
        data: [],
        meta: {
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 0,
          totalAvailable: 0,
          totalUsedActive: 0,
        },
      };
    }
  },

  /**
   * Lấy danh sách vé cho user (user only) - GET /ticket/user
   * @returns Danh sách vé available cho user
   */
  getAllUser: async (): Promise<BackendTicket[]> => {
    try {
      const url = buildUrl(`/ticket/user`);
      const data = await fetcher(url);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error("❌ Failed to fetch user tickets:", error);
      return [];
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
   * Lấy danh sách vé của người dùng hiện tại - GET /ticket/tickets-by-user-id
   * @param filters Query parameters for filtering and pagination
   * @returns Danh sách vé với pagination
   */
  getUserTickets: async (filters: TicketFilters = {}): Promise<TicketsResponse> => {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams();
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.take) queryParams.append("take", filters.take.toString());
      if (filters.is_used !== undefined)
        queryParams.append("is_used", filters.is_used.toString());
      if (filters.active !== undefined)
        queryParams.append("active", filters.active.toString());
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);
      if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);
      if (filters.sortOrder) queryParams.append("sortOrder", filters.sortOrder);

      const queryString = queryParams.toString();
      const url = buildUrl(
        `/ticket/tickets-by-user-id${queryString ? `?${queryString}` : ""}`
      );

      const data = await fetcher(url);

      // Ensure we always return a valid response structure
      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
          totalAvailable: data?.meta?.totalAvailable || 0,
          totalUsedActive: data?.meta?.totalUsedActive || 0,
          revenue: data?.meta?.revenue,
        },
      };
    } catch (error) {
      console.error("Failed to fetch user tickets:", error);
      return {
        data: [],
        meta: {
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 0,
          totalAvailable: 0,
          totalUsedActive: 0,
        },
      };
    }
  },

  // Legacy method for backward compatibility - now redirects to getAllAdmin
  getAll: async (filters: TicketFilters = {}): Promise<TicketsResponse> => {
    console.warn("⚠️ ticketsApi.getAll is deprecated. Use ticketsApi.getAllAdmin instead.");
    return ticketsApi.getAllAdmin(filters);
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
