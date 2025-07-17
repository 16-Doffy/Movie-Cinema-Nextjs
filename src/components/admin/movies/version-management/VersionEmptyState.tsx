import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Monitor, Zap } from "lucide-react";

interface VersionEmptyStateProps {
  searchTerm: string;
  filterStatus: string;
  onCreateClick: () => void;
}

export function VersionEmptyState({
  searchTerm,
  filterStatus,
  onCreateClick,
}: VersionEmptyStateProps) {
  return (
    <Card className="glass-effect border-gray-700/50 backdrop-blur-sm p-12 text-center animate-slide-up animation-delay-800">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="p-6 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-3xl shadow-2xl">
            <Monitor className="h-12 w-12 text-gray-400" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/10 to-cyan-500/10 rounded-3xl blur-xl"></div>
        </div>

        <div className="space-y-3">
          <h3 className="text-2xl font-bold text-white">
            {searchTerm ? "No matching versions" : "No versions found"}
          </h3>
          <p className="text-gray-400 text-lg max-w-md">
            {searchTerm
              ? `No versions match "${searchTerm}" in the ${filterStatus} category`
              : `No ${
                  filterStatus === "all" ? "" : filterStatus + " "
                }versions available`}
          </p>
        </div>

        {filterStatus === "active" && !searchTerm && (
          <Button
            onClick={onCreateClick}
            className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold px-8 py-4 rounded-xl shadow-2xl shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-3" />
            Create Your First Version
            <Zap className="h-5 w-5 ml-3" />
          </Button>
        )}
      </div>
    </Card>
  );
} 