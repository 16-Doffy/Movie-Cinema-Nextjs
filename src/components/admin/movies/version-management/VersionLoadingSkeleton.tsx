import React from "react";
import { Card } from "@/components/ui/card";

export const VersionLoadingSkeleton = React.memo(() => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {[...Array(8)].map((_, i) => (
      <Card
        key={i}
        className="glass-effect bg-gradient-to-br from-gray-700/20 to-gray-800/20 border-gray-600/30 animate-pulse"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 bg-gray-600/50 rounded-xl"></div>
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-600/50 rounded-lg"></div>
              <div className="h-3 bg-gray-600/50 rounded w-3/4"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-8 bg-gray-600/50 rounded-lg"></div>
            <div className="h-8 bg-gray-600/50 rounded-lg"></div>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 h-9 bg-gray-600/50 rounded-lg"></div>
            <div className="h-9 w-12 bg-gray-600/50 rounded-lg"></div>
          </div>
        </div>
      </Card>
    ))}
  </div>
));

VersionLoadingSkeleton.displayName = "VersionLoadingSkeleton"; 