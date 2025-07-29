"use client";

import { memo } from "react";
import { Card } from "@/components/ui/card";

// Staggered animations utility (reused from MovieList)
const staggeredAnimations = {
  pulse: (index: number, delay: number = 50) => ({
    animationDelay: `${index * delay}ms`,
    animationDuration: "500ms",
    animationFillMode: "both",
    animationName: "pulse",
  }),
};

interface LoadingStateProps {
  message?: string;
}

export const LoadingState = memo(({ message = "Loading movies..." }: LoadingStateProps) => {
  return (
    <section
      aria-label="Loading movies"
      role="region"
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 animate-fade-in"
    >
      {[...Array(12)].map((_, i) => (
        <Card
          key={i}
          className="glass-effect border border-border/30 backdrop-blur-sm hover:glass-effect-strong transition-all duration-300 overflow-hidden"
          style={staggeredAnimations.pulse(i, 50)}
        >
          <div className="aspect-[2/3] relative bg-gradient-to-br from-gray-700/50 to-gray-800/50 shimmer-effect"></div>
          <div className="p-2 space-y-2">
            <div className="h-4 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded shimmer-effect"></div>
            <div className="h-3 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-3/4 shimmer-effect"></div>
            <div className="h-3 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-1/2 shimmer-effect"></div>
            <div className="flex gap-1 pt-1">
              <div className="h-6 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded flex-1 shimmer-effect"></div>
              <div className="h-6 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-8 shimmer-effect"></div>
            </div>
          </div>
        </Card>
      ))}
    </section>
  );
});

LoadingState.displayName = "LoadingState";
