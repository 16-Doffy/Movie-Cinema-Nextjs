import React, { memo } from "react";

const OrderLoadingSkeleton: React.FC = memo(() => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          style={{ animationDelay: `${i * 100}ms` }}
          className="glass-effect bg-gradient-to-br from-gray-700/20 to-gray-800/20 border-gray-600/30 rounded-2xl p-6 animate-pulse animate-slide-up"
        >
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="h-6 w-20 bg-gray-600/50 rounded-full"></div>
              <div className="h-6 w-24 bg-gray-600/50 rounded-full"></div>
            </div>

            {/* Order ID */}
            <div className="h-5 w-32 bg-gray-600/50 rounded-lg"></div>

            {/* Customer Info */}
            <div className="space-y-2">
              <div className="h-4 w-40 bg-gray-600/50 rounded-lg"></div>
              <div className="h-3 w-32 bg-gray-600/50 rounded-lg"></div>
            </div>

            {/* Cinema & Movie */}
            <div className="space-y-2">
              <div className="h-4 w-36 bg-gray-600/50 rounded-lg"></div>
              <div className="h-4 w-28 bg-gray-600/50 rounded-lg"></div>
            </div>

            {/* Payment Method */}
            <div className="h-4 w-24 bg-gray-600/50 rounded-lg"></div>

            {/* Additional Info */}
            <div className="flex items-center justify-between">
              <div className="h-3 w-16 bg-gray-600/50 rounded-lg"></div>
              <div className="h-3 w-16 bg-gray-600/50 rounded-lg"></div>
            </div>

            {/* Date */}
            <div className="h-3 w-20 bg-gray-600/50 rounded-lg"></div>

            {/* Button */}
            <div className="h-10 w-full bg-gray-600/50 rounded-xl mt-4"></div>
          </div>
        </div>
      ))}
    </div>
  );
});

OrderLoadingSkeleton.displayName = "OrderLoadingSkeleton";

export default OrderLoadingSkeleton;
