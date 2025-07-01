// hooks/usePromotions.ts
import { useEffect, useState } from "react";
import { Promotion } from "../types/index";

const API_BASE = "https://benestjs-production.up.railway.app/promotion";

export const usePromotions = (accessToken: string) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_BASE, {
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
      });
      if (!response.ok) throw new Error("Failed to fetch promotions");
      const data: Promotion[] = await response.json();
      setPromotions(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, [accessToken]);

  return { promotions, loading, error, refetch: fetchPromotions };
};
