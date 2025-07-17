import { useEffect, useState, useCallback } from "react";
import { Promotion } from "../../api/types";
import { promotionsApi } from "../../api/modules/promotions";

export interface PromotionFilters {
  page?: number;
  take?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
  is_active?: boolean | null;
  endTime?: string | null;
  startTime?: string | null;
  promotion_type_id?: number | null;
  exchangeTo?: number | null;
  exchangeFrom?: number | null;
  exchange?: number | null;
}

export interface PromotionMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  activeCount: number;
  deletedCount: number;
}

export interface PromotionResponse {
  data: Promotion[];
  total: number;
  page: number;
  take: number;
  totalPages: number;
  meta?: PromotionMeta;
}

/**
 * Custom hook để quản lý state của promotions với backend pagination
 * @param accessToken - Token xác thực
 * @param filters - Filters và pagination parameters
 * @returns Object chứa promotions data, loading state, error, meta information, và refetch function
 */
export const usePromotions = (
  accessToken: string,
  filters: PromotionFilters = {}
) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentTake, setCurrentTake] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<PromotionMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
    activeCount: 0,
    deletedCount: 0,
  });

  const fetchPromotions = useCallback(
    async (customFilters?: PromotionFilters) => {
      if (!accessToken) {
        setError("Access token is required");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Merge filters with custom filters
        const finalFilters = { ...filters, ...customFilters };

        // Set default values
        const queryParams = {
          page: finalFilters.page ?? 1,
          take: finalFilters.take ?? 10,
          search: finalFilters.search ?? "",
          sortBy: finalFilters.sortBy ?? "promotion.start_time",
          sortOrder: finalFilters.sortOrder ?? ("ASC" as const),
          is_active: finalFilters.is_active,
          endTime: finalFilters.endTime,
          startTime: finalFilters.startTime,
          promotion_type_id: finalFilters.promotion_type_id,
          exchangeTo: finalFilters.exchangeTo ?? null,
          exchangeFrom: finalFilters.exchangeFrom ?? null,
          exchange: finalFilters.exchange ?? null,
        };

        const response: PromotionResponse = await promotionsApi.getAll(
          accessToken,
          queryParams
        );

        setPromotions(response.data);
        setTotal(response.total);
        setTotalPages(response.totalPages);
        setCurrentPage(response.page);
        setCurrentTake(response.take);

        // Update meta information
        if (response.meta) {
          setMeta(response.meta);
        }
      } catch (err: any) {
        console.error("Error fetching promotions:", err);
        setError(err.message ?? "Failed to fetch promotions");
        setPromotions([]);
        setTotal(0);
        setTotalPages(0);
        setMeta({
          total: 0,
          page: 1,
          pageSize: 10,
          totalPages: 0,
          activeCount: 0,
          deletedCount: 0,
        });
      } finally {
        setLoading(false);
      }
    },
    [accessToken, filters]
  );

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  return {
    promotions,
    total,
    totalPages,
    currentPage,
    currentTake,
    loading,
    error,
    meta,
    refetch: fetchPromotions,
    activeCount: meta.activeCount,
    deletedCount: meta.deletedCount,
    pageSize: meta.pageSize,
  };
};
