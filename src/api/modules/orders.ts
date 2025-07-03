import { buildUrl, fetcher, handleApiError } from "../utils";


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

  // Create payment link for online payments - POST /order/create-payment-link
  async createPaymentLink(paymentData: { payment_method_id: string; [key: string]: any }): Promise<{ paymentUrl?: string; [key: string]: any }> {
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
};
