import { buildUrl, fetcher, handleApiError } from '../utils';
import { Ticket } from '../types';

/**
 * Yêu cầu đặt vé
 */
interface BookingRequest {
  scheduleId: string;
  seatIds: string[];
  promotionCode?: string;
}

/**
 * Phản hồi từ yêu cầu đặt vé
 */
interface BookingResponse extends Ticket {
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
}

/**
 * API module để quản lý vé xem phim
 */
export const ticketsApi = {
  /**
   * Lấy danh sách tất cả vé
   * @returns Danh sách vé
   */
  getAll: async (): Promise<Ticket[] | undefined> => {
    try {
      return await fetcher(buildUrl('/tickets'));
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy thông tin chi tiết của một vé
   * @param id ID của vé
   * @returns Thông tin vé
   */
  getById: async (id: string): Promise<Ticket | undefined> => {
    try {
      return await fetcher(buildUrl(`/tickets/${id}`));
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy danh sách vé của một người dùng
   * @param userId ID của người dùng
   * @returns Danh sách vé
   */
  getUserTickets: async (userId: string): Promise<Ticket[] | undefined> => {
    try {
      return await fetcher(buildUrl(`/users/${userId}/tickets`));
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Đặt vé xem phim
   * @param data Thông tin đặt vé
   * @returns Thông tin vé đã đặt
   */
  book: async (data: BookingRequest): Promise<BookingResponse | undefined> => {
    try {
      return await fetcher(buildUrl('/tickets/book'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Hủy vé
   * @param id ID của vé cần hủy
   * @returns Thông báo kết quả
   */
  cancel: async (id: string): Promise<{ message: string } | undefined> => {
    try {
      return await fetcher(buildUrl(`/tickets/${id}/cancel`), {
        method: 'POST'
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Xác thực vé thông qua mã QR
   * @param qrCode Mã QR của vé
   * @returns Kết quả xác thực
   */
  validateTicket: async (qrCode: string): Promise<{
    valid: boolean;
    ticket?: Ticket;
    message: string;
  }> => {
    if (!qrCode?.trim()) {
      return {
        valid: false,
        message: 'Mã QR không hợp lệ'
      };
    }

    try {
      return await fetcher(buildUrl('/tickets/validate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode })
      });
    } catch (error) {
      handleApiError(error);
      return {
        valid: false,
        message: 'Có lỗi xảy ra khi xác thực vé'
      };
    }
  },

  /**
   * Lấy lịch sử đặt vé của người dùng
   * @param userId ID của người dùng
   * @param params Tham số lọc và phân trang
   * @returns Danh sách vé và thông tin phân trang
   */
  getBookingHistory: async (userId: string, params?: {
    status?: 'pending' | 'confirmed' | 'cancelled';
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    tickets: Ticket[];
    total: number;
    page: number;
    totalPages: number;
  }> => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) queryParams.append(key, value.toString());
        });
      }
      return await fetcher(buildUrl(`/users/${userId}/booking-history?${queryParams}`));
    } catch (error) {
      handleApiError(error);
      return {
        tickets: [],
        total: 0,
        page: 1,
        totalPages: 0
      };
    }
  }
};