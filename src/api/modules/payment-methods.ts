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

export interface DailyOrderReport {
  paymentMethod: string;
  totalOrders: number;
  totalRevenue: string;
  totalFail: number;
  reportDate: string;
}

export interface DailyOrderReportResponse {
  data: DailyOrderReport[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

export interface GetDailyOrderReportsParams {
  page?: number;
  take?: number;
  search?: string;
  reportDate: string;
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

  async getAllStatus(): Promise<AllPaymentGatewayStatus> {
    try {
      return await fetcher(
        buildUrl("/order/admin/check-all-gateway-status"),
        undefined,
        { auth: true }
      );
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  async getDailyOrderReport(
    reportDate: string
  ): Promise<DailyOrderReportResponse> {
    try {
      const query = new URLSearchParams({
        page: "1",
        take: "10",
        reportDate,
      });

      const url = `/overview/reports/daily-orders?${query.toString()}`;
      return await fetcher(url, undefined, { auth: true });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  getDailyOrderReports: async (
    params: GetDailyOrderReportsParams
  ): Promise<DailyOrderReportResponse> => {
    try {
      const query = new URLSearchParams();

      if (params.page) query.append("page", params.page.toString());
      if (params.take) query.append("take", params.take.toString());
      if (params.search) query.append("search", params.search);
      if (params.reportDate) query.append("reportDate", params.reportDate);

      const url = `/overview/reports/daily-orders?${query.toString()}`;
      return await fetcher(url, undefined, { auth: true });
    } catch (error) {
      handleApiError(error);

      throw error;
    }
  },
};
