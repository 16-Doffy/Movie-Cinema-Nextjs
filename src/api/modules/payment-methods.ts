import { fetcher, buildUrl, handleApiError } from "../index";

export interface PaymentMethodEntity {
  id: number;
  name: string;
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

export const paymentMethodsApi = {
  async getAll(): Promise<PaymentMethodEntity[]> {
    try {
      return await fetcher(buildUrl("/payment-methods"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async getById(id: number): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async create(data: CreatePaymentMethodDto): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl("/payment-methods"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async update(
    id: number,
    data: UpdatePaymentMethodDto
  ): Promise<PaymentMethodEntity> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async softDelete(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async restore(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}/restore`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async delete(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/payment-methods/${id}`), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
