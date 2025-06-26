import { buildUrl, handleApiError } from "../utils";
import { fetcher } from "@/lib/api/fetcher";

// Based on CreateOrderBillDto from backend
export interface OrderSeat {
  id: string;
  seat_row: string;
  seat_column: string;
  audience_type: "adult" | "student" | "child";
}

export interface OrderProduct {
  product_id: number;
  quantity: number;
}

export interface CreateOrderDto {
  payment_method_id: string;
  total_prices: string;
  promotion_id?: number; // Optional in backend
  schedule_id: number;
  seats: OrderSeat[];
  products?: OrderProduct[]; // Optional in backend
  customer_id?: string; // Optional - for member score functionality
}

export interface Order {
  id: number;
  customer_id: string;
  total_prices: string;
  payment_method_id: string;
  promotion_id?: number;
  schedule_id: number;
  user_id: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  payUrl?: string; // For third-party payment redirects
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
    logo: "https://itviec.com/rails/active_storage/representations/proxy/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaHBBM0E3SHc9PSIsImV4cCI6bnVsbCwicHVyIjoiYmxvYl9pZCJ9fQ==--3873048b5c25240e612222d38b001c927993024c/eyJfcmFpbHMiOnsibWVzc2FnZSI6IkJBaDdCem9MWm05eWJXRjBTU0lJY0c1bkJqb0dSVlE2RkhKbGMybDZaVjkwYjE5c2FXMXBkRnNIYVFJc0FXa0NMQUU9IiwiZXhwIjpudWxsLCJwdXIiOiJ2YXJpYXRpb24ifX0=--15c3f2f3e11927673ae52b71712c1f66a7a1b7bd/MoMo%20Logo.png",
  },
  {
    id: "3",
    name: "PayPal",
    type: "online",
    logo: "https://www.citypng.com/public/uploads/preview/transparent-hd-paypal-logo-701751694777788ilpzr3lary.png",
  },
  {
    id: "4",
    name: "Visa",
    type: "online",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/1024px-Visa_Inc._logo.svg.png",
  },
  {
    id: "5",
    name: "VNPay",
    type: "online",
    logo: "https://cdn.haitrieu.com/wp-content/uploads/2022/10/Icon-VNPAY-QR.png",
  },
  {
    id: "6",
    name: "ZaloPay",
    type: "online",
    logo: "https://cdn.haitrieu.com/wp-content/uploads/2022/10/Logo-ZaloPay-Square.png",
  },
];

export interface QRCodeScanDto {
  qrCode: string;
}

export const ordersApi = {
  // Create a new order/booking - POST /order
  async createOrder(orderData: CreateOrderDto): Promise<Order> {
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

  // Get order by ID - GET /order/:id
  async getOrderById(id: number): Promise<Order> {
    try {
      return await fetcher(buildUrl(`/order/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all orders (admin/employee only) - GET /order/all
  async getAllOrders(): Promise<Order[]> {
    try {
      return await fetcher(buildUrl("/order/all"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get orders by user ID - GET /order/getorderbyUserID/:id
  async getOrdersByUserId(userId: number): Promise<Order[]> {
    try {
      return await fetcher(buildUrl(`/order/getorderbyUserID/${userId}`));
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
};
