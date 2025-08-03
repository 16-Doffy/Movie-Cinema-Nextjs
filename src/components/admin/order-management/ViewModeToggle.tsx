import React, { memo } from "react";
import { Grid3X3, List, Eye } from "lucide-react";

interface ViewModeToggleProps {
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
}

const ViewModeToggle: React.FC<ViewModeToggleProps> = memo(
  ({ viewMode, setViewMode }) => {
    return (
      <div className="relative">
        <div className="flex items-center gap-2 mb-3">
          <Eye className="h-4 w-4 text-blue-400" />
          <span className="text-sm font-medium text-blue-300">View Mode</span>
        </div>

        <div className="inline-flex rounded-xl glass-effect border border-blue-500/30 bg-gray-800/50 shadow-lg overflow-hidden backdrop-blur-sm">
          <button
            className={`px-4 py-3 flex items-center gap-2 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:z-10 relative ${
              viewMode === "grid"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
            }`}
            aria-label="Grid view"
            aria-pressed={viewMode === "grid"}
            onClick={() => setViewMode("grid")}
            type="button"
          >
            <Grid3X3 className="h-4 w-4" />
            <span>Grid</span>
            {viewMode === "grid" && (
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-50 rounded-lg"></div>
            )}
          </button>

          <button
            className={`px-4 py-3 flex items-center gap-2 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:z-10 relative ${
              viewMode === "list"
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                : "text-gray-300 hover:bg-gray-700/50 hover:text-white"
            }`}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            onClick={() => setViewMode("list")}
            type="button"
          >
            <List className="h-4 w-4" />
            <span>List</span>
            {viewMode === "list" && (
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-50 rounded-lg"></div>
            )}
          </button>
        </div>
      </div>
    );
  }
);

ViewModeToggle.displayName = "ViewModeToggle";

export default ViewModeToggle;
