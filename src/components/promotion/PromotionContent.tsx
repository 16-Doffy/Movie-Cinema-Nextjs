// components/promotion/PromotionContent.tsx
import { Promotion } from "../../api/types";
import { PromotionEmptyState } from "./PromotionEmptyState";
import { PromotionLoadingSkeleton } from "./PromotionLoadingSkeleton";
import PromotionsGrid from "./PromotionsGrid";
import { Pagination } from "../ui/pagination";

interface ActionLoading {
  create: boolean;
  update: boolean;
  delete: string | null;
}

interface PromotionContentProps {
  promotions: Promotion[];
  loading: boolean;
  isFiltersActive: boolean;
  totalPages: number;
  currentPage: number;
  total: number;
  currentTake: number;
  actionLoading: ActionLoading;
  onEdit: (promotion: Promotion) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onCreateNew: () => void;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (take: number) => void;
}

export function PromotionContent({
  promotions,
  loading,
  isFiltersActive,
  totalPages,
  currentPage,
  total,
  currentTake,
  actionLoading,
  onEdit,
  onDelete,
  onPageChange,
  onItemsPerPageChange,
  onCreateNew,
}: Readonly<PromotionContentProps>) {
  if (loading) {
    return <PromotionLoadingSkeleton />;
  }

  if (promotions.length === 0) {
    return (
      <PromotionEmptyState
        isFiltersActive={isFiltersActive}
        onCreateNew={onCreateNew}
        isCreating={actionLoading.create}
      />
    );
  }

  return (
    <>
      <PromotionsGrid
        promotions={promotions}
        onEdit={onEdit}
        onDelete={onDelete}
        // actionLoading={actionLoading} loi thi unbind cai nay
      />
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={total}
          itemsPerPage={currentTake}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
        />
      )}
    </>
  );
}
