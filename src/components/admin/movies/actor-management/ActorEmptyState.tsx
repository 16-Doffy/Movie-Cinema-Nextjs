import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Users, Star } from "lucide-react";

interface ActorEmptyStateProps {
  searchTerm: string;
  filterStatus: string;
  onCreateClick: () => void;
}

export function ActorEmptyState({
  searchTerm,
  filterStatus,
  onCreateClick,
}: ActorEmptyStateProps) {
  return (
    <Card className="glass-effect border border-gray-700/50 backdrop-blur-xl shadow-xl rounded-2xl animate-fade-in">
      <div className="p-16 text-center">
        <div className="relative mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-3xl shadow-2xl">
            <Users className="h-12 w-12 text-gray-500" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-3xl blur-xl"></div>
        </div>
        <h3 className="text-3xl font-bold text-gray-300 mb-4">
          No Actors Found
        </h3>
        <p className="text-gray-400 text-lg font-medium mb-6">
          {searchTerm || filterStatus !== "all"
            ? "Try adjusting your search criteria or filters to find more actors."
            : "Start building your cast by adding talented actors to your database."}
        </p>
        {!searchTerm && filterStatus === "all" && (
          <Button
            onClick={onCreateClick}
            className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold px-8 py-4 text-lg rounded-xl shadow-2xl hover:shadow-red-500/30 transition-all duration-300 transform hover:scale-[1.02]"
          >
            <Plus className="h-5 w-5 mr-3" />
            Add Your First Actor
            <Star className="h-5 w-5 ml-3" />
          </Button>
        )}
      </div>
    </Card>
  );
} 