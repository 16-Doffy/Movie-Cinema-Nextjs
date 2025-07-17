import React from 'react';
import { Receipt, RefreshCw } from 'lucide-react';

interface OrderEmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

const OrderEmptyState: React.FC<OrderEmptyStateProps> = ({
  hasFilters,
  onClearFilters,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-border/50 backdrop-blur-xl shadow-2xl p-16 text-center flex flex-col items-center gap-8 max-w-lg mx-auto animate-fade-in-up">
      {/* Animated background elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-primary/5 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-10 right-10 w-16 h-16 bg-violet-500/5 rounded-full blur-xl animate-pulse animation-delay-2000" />
      <div className="absolute top-1/2 left-1/2 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl animate-pulse animation-delay-4000" />
      <div className="relative z-10 flex flex-col items-center gap-8">
        <div className="p-8 bg-gradient-to-br from-primary/10 to-violet-500/10 rounded-full glass-effect-strong shadow-2xl group">
          <Receipt className="h-16 w-16 text-primary group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
        </div>
        <div className="space-y-4 animate-fade-in-up animation-delay-200">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
            {hasFilters ? "No matching orders" : "No orders yet"}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
            {hasFilters
              ? "No orders match your current filters. Try adjusting your search criteria or clear filters."
              : "Ready to manage your first order? Orders will appear here as soon as they are created."}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-400">
          {hasFilters && (
            <button
              onClick={onClearFilters}
              className="flex items-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 text-primary font-medium hover:bg-primary/20 transition-colors glass-effect border border-primary/20"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Clear Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderEmptyState; 