import { Promotion } from "../../api/types";
import PromotionCard from "./PromotionCard";

interface ActionLoading {
  create: boolean;
  update: boolean;
  delete: string | null;
  restore?: string | null;
}

interface PromotionsGridProps {
  promotions: Promotion[];
  onEdit: (promotion: Promotion) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  actionLoading?: ActionLoading;
}

const PromotionsGrid = ({
  promotions,
  onEdit,
  onDelete,
  onRestore,
  actionLoading,
}: PromotionsGridProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {promotions.map((promotion) => (
        <PromotionCard
          key={promotion.id}
          promotion={promotion}
          onEdit={onEdit}
          onDelete={onDelete}
          onRestore={onRestore}
          actionLoading={actionLoading}
        />
      ))}
    </div>
  );
};

export default PromotionsGrid;
