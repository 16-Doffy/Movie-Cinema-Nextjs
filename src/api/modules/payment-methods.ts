import { fetcher, buildUrl, handleApiError } from "../index";

export interface PaymentMethodEntity {
  id: number;
  method_name: string;
  description?: string;
  is_active: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePaymentMethodDto {
  method_name: string;
  description?: string;
  is_active?: boolean;
}

export interface UpdatePaymentMethodDto {
  method_name?: string;
  description?: string;
  is_active?: boolean;
}

export interface PaymentGatewayStatus {
  totalSuccess: number;
  totalFailed: number;
  totalRevenue: number;
}

export interface AllPaymentGatewayStatus {
  [method: string]: PaymentGatewayStatus;
}

export const paymentMethodsApi = {
  // Get all payment methods - GET /payment-methods
  async getAll(): Promise<PaymentMethodEntity[]> {
    try {
      return await fetcher(buildUrl("/payment-methods"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get payment method by ID - GET /payment-methods/:id
  async getById(id: number): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create payment method - POST /payment-methods (admin/employee only)
  async create(data: CreatePaymentMethodDto): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl("/payment-methods"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update payment method - PUT /payment-methods/:id (admin/employee only)
  async update(
    id: number,
    data: UpdatePaymentMethodDto
  ): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete payment method - PATCH /payment-methods/:id (admin/employee only)
  async softDelete(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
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

  // Restore payment method - PATCH /payment-methods/:id/restore (admin/employee only)
  async restore(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}/restore`), {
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

  // Hard delete payment method - DELETE /payment-methods/:id (admin only)
  async delete(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all gateway statuses - GET /order/admin/check-all-gateway-status (admin only)
  async getAllStatus(): Promise<AllPaymentGatewayStatus> {
    try {
      return await fetcher(buildUrl("/order/admin/check-all-gateway-status"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
