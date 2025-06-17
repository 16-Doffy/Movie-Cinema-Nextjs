import PromotionCard from "./PromotionCard";
import { Promotion } from "../../types/index";

interface PromotionsGridProps {
  promotions: Promotion[];
  onEdit: (promotion: Promotion) => void;
  onDelete: (id: number) => void;
}

const PromotionsGrid = ({
  promotions,
  onEdit,
  onDelete,
}: PromotionsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {promotions.map((promotion) => (
        <PromotionCard
          key={promotion.id}
          promotion={promotion}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default PromotionsGrid;
