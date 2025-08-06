import { buildUrl, fetcher, handleApiError } from "../utils";
import { Booking } from "../types";

// Based on OrderBillType from backend
export interface SeatInfo {
  id: string;
  audience_type: "adult" | "children" | "student"; // Must match backend AudienceType enum
}

export interface ProductOrderItem {
  product_id: number;
  quantity: number;
}

export interface CreateOrderDto {
  payment_method_id: number;
  total_prices: string;
  promotion_id: number;
  schedule_id: number;
  seats: SeatInfo[];
  products?: ProductOrderItem[];
  customer_id?: string;
}

export interface RepayOrderDto extends CreateOrderDto {
  original_tickets: string;
}

export interface Order {
  id: number;
  customer_id?: string;
  customer_username?: string;
  total_prices: string;
  payment_method_id: number;
  promotion_id?: number;
  schedule_id: number;
  user_id: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  payUrl?: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: "cash" | "online";
  logo?: string;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "1",
    name: "Cash",
    type: "cash",
  },
  {
    id: "2",
    name: "MoMo",
    type: "online",
    logo: "https://raw.githubusercontent.com/vitoo16/IMAGESFAKEDATA/refs/heads/main/MoMo%20Logo.webp",
  },
  {
    id: "3",
    name: "PayPal",
    type: "online",
    logo: "https://raw.githubusercontent.com/vitoo16/IMAGESFAKEDATA/refs/heads/main/transparent-hd-paypal-logo-701751694777788ilpzr3lary.png",
  },
  {
    id: "4",
    name: "Visa",
    type: "online",
    logo: "https://raw.githubusercontent.com/vitoo16/IMAGESFAKEDATA/refs/heads/main/Visa_Inc._logo.svg.png",
  },
  {
    id: "5",
    name: "VNPay",
    type: "online",
    logo: "https://raw.githubusercontent.com/vitoo16/IMAGESFAKEDATA/refs/heads/main/Icon-VNPAY-QR.webp",
  },
  {
    id: "6",
    name: "ZaloPay",
    type: "online",
    logo: "https://raw.githubusercontent.com/vitoo16/IMAGESFAKEDATA/refs/heads/main/Logo-ZaloPay-Square.webp",
  },
];

export interface QRCodeScanDto {
  qrCode: string;
}

// Add order status and filtering interfaces
export type OrderStatus = "success" | "failed" | "pending";
export type OrderStatusWithAll = "all" | OrderStatus;

export interface OrderFilters {
  page?: number;
  take?: number;
  status?: OrderStatusWithAll;
  search?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  paymentMethod?: string;
}

export interface OrdersResponse {
  data: EnhancedOrder[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    // Real totals from backend
    totalSuccess: number;
    totalFailed: number;
    totalPending: number;
    revenue: number;
  };
}

// Backend response interfaces matching mapToBookingSummaryLite
export interface BackendOrderDetail {
  id: number;
  total_each_ticket: string;
  ticketId: number;
  seat: {
    id: string;
    seat_row: string;
    seat_column: string;
  };
  ticketType: {
    ticket_name: string;
    audience_type: string;
  };
  start_movie_time: string;
  end_movie_time: string;
  movie: {
    id: number;
    name: string;
  };
}

export interface BackendOrderExtra {
  id: number;
  quantity: number;
  unit_price: string;
  status: string;
  product: {
    id: number;
    name: string;
    type: string;
    price: string;
  };
}

export interface BackendTransaction {
  transaction_code: string;
  transaction_date: string;
  status: string;
  PaymentMethod: {
    method_name: string;
  };
}

export interface EnhancedOrder {
  id: number;
  order_date: string;
  total_prices: string;
  original_tickets: string;
  status: OrderStatus;
  qr_code?: string;
  customer_id?: string;
  customer_username?: string;

  user: {
    id: string;
    username: string;
    email: string;
    role: number;
  };
  promotion?: {
    id: string;
    title: string;
  };
  cinemaroom: {
    id: number;
    name: string;
  };
  schedule: {
    id: number;
    start_time: string;
    end_time: string;
  };
  movie: {
    id: number;
    name: string;
    duration: number;
  };
  orderDetails: BackendOrderDetail[];
  orderExtras: BackendOrderExtra[];
  transaction: BackendTransaction;
}

export const ordersApi = {
  // Get payment methods - returns static payment methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      // For now, return static payment methods
      // In the future, this could be an API call to get dynamic payment methods
      return Promise.resolve(PAYMENT_METHODS);
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get payment methods for user (excludes cash payment)
  async getUserPaymentMethods(): Promise<PaymentMethod[]> {
    try {
      // Filter out cash payment for users
      const userPaymentMethods = PAYMENT_METHODS.filter(
        (method) => method.type !== "cash"
      );
      return Promise.resolve(userPaymentMethods);
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create a new order/booking - POST /order
  async createOrder(orderData: CreateOrderDto): Promise<{ payUrl: string }> {
    try {
      return await fetcher(buildUrl("/order"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all orders (admin/employee only) - GET /order/all with filters
  async getAllOrders(filters: OrderFilters = {}): Promise<OrdersResponse> {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append("page", filters.page.toString());
      if (filters.take) params.append("take", filters.take.toString());
      if (filters.status) params.append("status", filters.status);
      if (filters.search) params.append("search", filters.search);
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);
      if (filters.paymentMethod)
        params.append("paymentMethod", filters.paymentMethod);

      const url = params.toString()
        ? `/order/admin?${params.toString()}`
        : "/order/admin";
      const data = await fetcher(buildUrl(url));

      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || data?.total || 0,
          page: data?.meta?.page || data?.page || 1,
          pageSize: data?.meta?.pageSize || data?.pageSize || 10,
          totalPages: data?.meta?.totalPages || data?.totalPages || 0,
          totalSuccess: data?.meta?.totalSuccess || data?.totalSuccess || 0,
          totalFailed: data?.meta?.totalFailed || data?.totalFailed || 0,
          totalPending: data?.meta?.totalPending || data?.totalPending || 0,
          revenue: data?.meta?.revenue || data?.revenue || 0,
        },
      };
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get order by ID - GET /order/:id
  async getOrderById(id: string): Promise<Booking> {
    try {
      return await fetcher(buildUrl(`/order/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get orders by user ID - GET /order/getorderbyUserID/:id
  async getOrdersByUserId(userId: string): Promise<Booking[]> {
    try {
      return await fetcher(buildUrl(`/order/getOrdersByUserId/${userId}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Scan QR code - POST /order/scan-qr
  async scanQRCode(qrCode: string): Promise<any> {
    try {
      return await fetcher(buildUrl("/order/scan-qr"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrCode }),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create payment link for online payments - POST /order/create-payment-link
  async createPaymentLink(paymentData: {
    payment_method_id: number;
    [key: string]: any;
  }): Promise<{ paymentUrl?: string; [key: string]: any }> {
    try {
      return await fetcher(buildUrl("/order/create-payment-link"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Admin update order for repayment - POST /order/admin/update-order/:orderId
  async adminUpdateOrder(
    orderId: number,
    orderData: CreateOrderDto
  ): Promise<{ payUrl: string }> {
    try {
      return await fetcher(buildUrl(`/order/admin/${orderId}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async adminRepayOrder(
    orderId: number,
    orderData: CreateOrderDto
  ): Promise<{ payUrl: string }> {
    try {
      return await fetcher(buildUrl(`/order/admin/update-order/${orderId}`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Admin cancel order - PATCH /order/admin/cancel-order/:orderId
  async adminCancelOrder(orderId: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/order/admin/cancel-order/${orderId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // User process payment for pending order - POST /order/user/process-payment/:orderId
  async userProcessOrderPayment(
    orderId: number,
    orderData: CreateOrderDto
  ): Promise<{ payUrl: string }> {
    try {
      return await fetcher(buildUrl(`/order/user/process-payment/${orderId}`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
