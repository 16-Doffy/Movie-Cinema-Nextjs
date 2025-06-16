// hooks/usePromotions.ts
import { useEffect, useState } from "react";
import { Promotion } from "../../types/index";

const API_BASE = "https://68352d96cd78db2058c0793b.mockapi.io/Promotion";

export const usePromotions = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        setLoading(true);
        const response = await fetch(API_BASE);
        if (!response.ok) throw new Error("Failed to fetch promotions");
        const data: Promotion[] = await response.json();
        setPromotions(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  return { promotions, loading, error };
};
