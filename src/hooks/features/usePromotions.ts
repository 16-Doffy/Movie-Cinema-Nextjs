import { useEffect, useState, useCallback } from "react";
import { Promotion } from "../../types/index";
import { promotionsApi } from "../../api/modules/promotions";

/**
 * Custom hook để quản lý state của promotions (optimized version)
 * @param accessToken - Token xác thực
 * @returns Object chứa promotions data, loading state, error, và refetch function
 */
export const usePromotions = (accessToken: string) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch tất cả promotions từ API
   */
  const fetchPromotions = useCallback(async () => {
    if (!accessToken) {
      setError("Access token is required");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await promotionsApi.getAll(accessToken);
      setPromotions(data);
    } catch (err: any) {
      console.error("Error fetching promotions:", err);
      setError(err.message ?? "Failed to fetch promotions");
      setPromotions([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  // Effect để fetch promotions khi accessToken thay đổi
  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  return {
    // Data
    promotions,

    // States
    loading,
    error,

    // Actions
    refetch: fetchPromotions,
  };
};
