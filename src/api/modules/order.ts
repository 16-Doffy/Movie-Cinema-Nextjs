import { buildUrl, fetcher } from "../utils";

// Định nghĩa kiểu dữ liệu cho response của order
export interface OrderResponse {
  id: number;
  order_date: string;
  total_prices: string;
  status: string;
  qr_code: string | null;
  customer_id?: string;
  user_id?: string;

  user: {
    id: string;
    username: string;
    email: string;
    role: number;
  };
  promotion: {
    id: string;
    title: string;
  };
  cinemaroom: {
    id: number;
    name: string;
  };
  schedule?: {
    id: number;
    start_time: string;
    end_time: string;
  };
  movie?: {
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
  }>;
  orderExtras: Array<{
    id: string;
    quantity: number;
    unit_price: string;
    status: string;
    product: {
      id: string;
      name: string;
      type: string;
      price: string;
    };
  }>;
  transaction: {
    transaction_code: string;
    transaction_date?: string;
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
export const getOrderByOrderId = async (
  id: string | number
): Promise<OrderResponse | undefined> => {
  try {
    return await fetcher(buildUrl(`/order/${id}`));
  } catch (error) {
    console.error("Error fetching order:", error);
    return undefined;
  }
};
