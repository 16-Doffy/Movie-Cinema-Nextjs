import { buildUrl } from '../utils';
import { fetcher } from '@/lib/api/fetcher';
// Định nghĩa kiểu dữ liệu cho response của order
export interface OrderResponse {
  id: number;
  order_date: string;
  total_prices: string;
  status: string;
  qr_code: string | null;
  user: {
    id: string;
    username: string;
    email: string;
  };
  promotion: {
    title: string;
  };
  cinemaroom: {
    id: number;
    name: string;
  };
  orderDetails: Array<{
    id: string;
    total_each_ticket: string;
    ticketId: string;
    seat: {
      id: string;
      seat_row: string;
      seat_column: string;
    };
    ticketType: {
      ticket_name: string;
    };
    start_movie_time: string;
    end_movie_time: string;
    movie: {
      id: number;
      name: string;
    };
  }>;
  orderExtras: Array<{
    id: string;
    quantity: string;
    unit_price: string;
    status: string;
    product: {
      id: string;
      name: string;
      type: string;
      price: string;
    };
    ticketType: {
      ticket_name: string;
    };
    start_movie_time: string;
    end_movie_time: string;
    movie: {
      id: number;
      name: string;
    };
  }>;
  transaction: {
    transaction_code: string;
    status: string;
    PaymentMethod: {
      method_name: string;
    };
  };
}

/**
 * Lấy thông tin order theo orderId
 * @param id Order ID
 * @returns OrderResponse hoặc undefined nếu lỗi
 */
export const getOrderByOrderId = async (id: string | number): Promise<OrderResponse | undefined> => {
  try {
    return await fetcher(buildUrl(`/order/${id}`));
  } catch (error) {
    console.error('Error fetching order:', error);
    return undefined;
  }
};
