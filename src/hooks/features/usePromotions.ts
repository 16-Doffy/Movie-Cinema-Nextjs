// hooks/usePromotions.ts
import { useEffect, useState } from "react";
import { Promotion } from "../../api/types";

const API_BASE = "https://benestjs-production.up.railway.app/promotion";

const DEFAULT_ACCESS_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2NvdW50X2lkIjoiN2IyNTgzOTQtNDhiZS0xMWYwLTkyM2MtYTJhYWNmMWE0YjhjIiwidXNlcm5hbWUiOiJ1c2VyMDIiLCJyb2xlX2lkIjozLCJpYXQiOjE3NTAxMzY1MTQsImV4cCI6MTc1MDE0NzMxNH0.qcJp1IE06_jQ2SG13JYFkkOGk86620w8aCPkcsb918A";

export const usePromotions = (accessToken: string = DEFAULT_ACCESS_TOKEN) => {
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
