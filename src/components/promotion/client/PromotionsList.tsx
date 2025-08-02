import { Promotion } from "../../../api/types";
import PromotionCard from "./PromotionCard";
import PromotionsLoadingSkeleton from "./PromotionsLoadingSkeleton";
import PromotionsEmptyState from "./PromotionsEmptyState";

interface PromotionsListProps {
  promotions: Promotion[];
  loading: boolean;
}

export default function PromotionsList({ promotions, loading }: PromotionsListProps) {
  if (loading) {
    return <PromotionsLoadingSkeleton />;
  }

  if (promotions.length === 0) {
    return <PromotionsEmptyState />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {promotions.map((promotion) => (
        <PromotionCard key={promotion.id} promotion={promotion} />
      ))}
    </div>
  );
}