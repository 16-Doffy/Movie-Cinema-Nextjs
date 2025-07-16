import { Plus, Tag } from "lucide-react";

interface PromotionEmptyStateProps {
  isFiltersActive: boolean;
  onCreateNew: () => void;
  isCreating: boolean;
}

export function PromotionEmptyState({
  isFiltersActive,
  onCreateNew,
  isCreating,
}: Readonly<PromotionEmptyStateProps>) {
  return (
    <div className="glass-effect rounded-xl p-12 text-center animate-fade-in">
      <Tag className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
      <h3 className="text-xl font-medium text-foreground mb-2">
        {isFiltersActive ? "No promotions found" : "No promotions yet"}
      </h3>
      <p className="text-muted-foreground mb-6">
        {isFiltersActive
          ? "Try adjusting your search terms or filters"
          : "Create your first promotion to get started"}
      </p>
      {!isFiltersActive && (
        <button
          onClick={onCreateNew}
          disabled={isCreating}
          className="bg-primary text-white px-6 py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold flex items-center space-x-2 mx-auto disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>{isCreating ? "Creating..." : "Create Promotion"}</span>
        </button>
      )}
    </div>
  );
}
