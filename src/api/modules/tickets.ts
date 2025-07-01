import { fetcher, buildUrl, handleApiError } from '../utils';
// import { fetcher } from '@/lib/api/fetcher';
import { Ticket } from '../types';

// Based on backend ticket controller and DTOs
export interface TicketMarkUsedDto {
  ticketIds: string[];
}

export interface BackendTicket {
  id: string;
  status: boolean; // paid status
  is_used: boolean;
  barcode?: string;
  qr_code?: string;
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

/**
 * API module để quản lý vé xem phim - Based on backend controller
 */
export const ticketsApi = {
  /**
   * Lấy danh sách tất cả vé (admin/employee only) - GET /ticket
   * @returns Danh sách vé
   */
  getAll: async (): Promise<BackendTicket[]> => {
    try {
      return await fetcher(buildUrl('/ticket'));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy thông tin chi tiết của một vé - GET /ticket/:id
   * @param id ID của vé
   * @returns Thông tin vé
   */
  getById: async (id: string): Promise<BackendTicket> => {
    try {
      return await fetcher(buildUrl(`/ticket/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  /**
   * Lấy danh sách vé của một người dùng - GET /ticket/user/:id
   * @param userId ID của người dùng
   * @returns Danh sách vé
   */
  getUserTickets: async (userId: string): Promise<BackendTicket[]> => {
    try {
      return await fetcher(buildUrl(`/ticket/user/${userId}`));
    } catch (error) {
      handleApiError(error);
      throw error;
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