import { Button } from "@/components/ui/button";
import {
  Tag,
  Plus,
  Sparkles,
  Film,
  Star,
  Archive,
} from "lucide-react";

interface GenreStats {
  total: number;
  active: number;
  deleted: number;
}

interface GenreHeaderProps {
  stats: GenreStats;
  onCreateClick: () => void;
}

export function GenreHeader({ stats, onCreateClick }: GenreHeaderProps) {
  return (
    <div className="relative">
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-600/20 to-indigo-700/20 backdrop-blur-sm border border-purple-500/30 shadow-2xl shadow-purple-500/25">
            <Tag className="h-8 w-8 text-purple-400" />
          </div>
          <div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-white via-purple-100 to-indigo-200 bg-clip-text text-transparent">
              Genre Management
            </h3>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2 glass-effect px-3 py-1 rounded-lg border border-purple-500/30">
                <Film className="h-4 w-4 text-purple-400" />
                <span className="text-purple-300 text-sm font-medium">
                  {stats.total} total genres
                </span>
              </div>
              <div className="flex items-center gap-2 glass-effect px-3 py-1 rounded-lg border border-green-500/30">
                <Star className="h-4 w-4 text-green-400" />
                <span className="text-green-300 text-sm font-medium">
                  {stats.active} active
                </span>
              </div>
              {stats.deleted > 0 && (
                <div className="flex items-center gap-2 glass-effect px-3 py-1 rounded-lg border border-amber-500/30">
                  <Archive className="h-4 w-4 text-amber-400" />
                  <span className="text-amber-300 text-sm font-medium">
                    {stats.deleted} archived
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <Button
          onClick={onCreateClick}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold px-6 py-3 rounded-xl shadow-2xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300 transform hover:scale-105 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center gap-3">
            <Plus className="h-5 w-5" />
            <span>Add Genre</span>
            <Sparkles className="h-4 w-4" />
          </div>
        </Button>
      </div>
    </div>
  );
} 