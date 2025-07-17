import { Plus, Tag } from "lucide-react";
import { PromotionMeta } from "../../hooks/features/usePromotions";

interface PromotionHeaderProps {
  readonly onCreateNew: () => void;
  readonly isCreating: boolean;
  readonly meta?: PromotionMeta;
}

export function PromotionHeader({
  onCreateNew,
  isCreating,
  meta,
}: PromotionHeaderProps) {
  return (
    <div className="glass-effect-ultra rounded-2xl p-4 sm:p-6 lg:p-8 animate-fade-in-up">
      <div className="flex flex-col gap-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Promotions Management
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg hidden sm:block">
              Manage promotional campaigns, discounts, and special offers
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {meta?.total ?? 0} promotion{(meta?.total ?? 0) !== 1 ? "s" : ""}{" "}
              found
            </p>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4 self-end sm:self-auto">
            <button
              onClick={onCreateNew}
              disabled={isCreating}
              className="bg-primary text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:opacity-90 transition-all duration-300 hover-lift font-semibold flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">
                {isCreating ? "Creating..." : "Create Promotion"}
              </span>
              <span className="sm:hidden">{isCreating ? "..." : "Create"}</span>
            </button>
            <div className="animate-float hidden sm:block">
              <Tag className="w-12 h-12 sm:w-16 sm:h-16 text-primary opacity-80" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
