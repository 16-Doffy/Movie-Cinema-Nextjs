import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";

// Based on CreateOrderBillDto from backend
export interface OrderSeat {
  id: string;
  seat_row: string;
  seat_column: string;
  audience_type: 'adult' | 'student' | 'child';
}

export interface OrderProduct {
  product_id: number;
  quantity: number;
}

export interface CreateOrderDto {
  payment_method_id: string;
  booking_date: Date;
  total_prices: string;
  promotion_id?: number; // Optional in backend
  schedule_id: number;
  seats: OrderSeat[];
  products?: OrderProduct[]; // Optional in backend
}

export interface Order {
  id: number;
  booking_date: string;
  total_prices: string;
  payment_method_id: string;
  promotion_id?: number;
  schedule_id: number;
  user_id: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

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

  // Get payment methods - GET /payment-methods
  async getPaymentMethods(): Promise<{ id: string; name: string }[]> {
    try {
      const apiResult = await fetcher('/payment-methods');
      const defaultMethods = [
        { id: '1', name: 'Cash' },
        { id: '2', name: 'MoMo' },
        { id: '3', name: 'Paypal' },
        { id: '4', name: 'Visa' },
        { id: '5', name: 'VNPay' },
        { id: '6', name: 'ZaloPay' },
      ];
      const merged = [...apiResult];
      defaultMethods.forEach(method => {
        if (!merged.find(m => m.name === method.name)) {
          merged.push(method);
        }
      });
      return merged;
    } catch {
      return [
        { id: '1', name: 'Cash' },
        { id: '2', name: 'MoMo' },
        { id: '3', name: 'Paypal' },
        { id: '4', name: 'Visa' },
        { id: '5', name: 'VNPay' },
        { id: '6', name: 'ZaloPay' },
      ];
    }
  },

  // Create payment link - POST /order/payment-link
  async createPaymentLink(data: { payment_method_id: string; [key: string]: any }): Promise<{ paymentUrl: string }> {
    try {
      return await fetcher('/order/payment-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
}; 