interface PromotionLoadingSkeletonProps {
  readonly count?: number;
}

export function PromotionLoadingSkeleton({
  count = 6,
}: PromotionLoadingSkeletonProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(count)].map((_, index) => {
        const uniqueKey = `skeleton-${index}-${Math.random()
          .toString(36)
          .substring(2, 11)}`;
        return (
          <div
            key={uniqueKey}
            className="glass-effect rounded-xl p-6 animate-shimmer"
          >
            <div className="space-y-4">
              <div className="h-6 bg-muted rounded animate-pulse"></div>
              <div className="h-4 bg-muted rounded animate-pulse"></div>
            </div>
            ;
          </div>
        );
      })}
    </div>
  );
}
