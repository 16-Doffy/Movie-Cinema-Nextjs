"use client";

import { useState, useEffect } from "react";
import { Promotion } from "../../api/types";
import { promotionsApi } from "../../api/modules/promotions";
import Cookies from "js-cookie";
import PageLayout from "../../components/common/PageLayout";
import PromotionsList from "../../components/promotion/client/PromotionsList";
import PromotionsHeader from "../../components/promotion/client/PromotionsHeader";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPromotions = async () => {
      try {
        setLoading(true);
        const accessToken = Cookies.get("accessToken") ?? "";
        const activePromotions = await promotionsApi.getActive(accessToken);
        
        if (Array.isArray(activePromotions)) {
          setPromotions(activePromotions);
          setError(null);
        } else {
          console.error("Invalid promotions data:", activePromotions);
          setPromotions([]);
          setError("Không thể tải dữ liệu khuyến mãi. Vui lòng thử lại sau.");
        }
      } catch (err: any) {
        console.error("Error fetching promotions:", err);
        setError(err.message ?? "Failed to fetch promotions");
      } finally {
        setLoading(false);
      }
    };

    fetchPromotions();
  }, []);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-8">
        <PromotionsHeader />
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <PromotionsList 
          promotions={promotions} 
          loading={loading} 
        />
      </div>
    </PageLayout>
  );
}