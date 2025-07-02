import { Button } from "@/components/ui/button";
import {
  Monitor,
  Plus,
  Sparkles,
  Film,
  Star,
  Archive,
} from "lucide-react";

interface VersionStats {
  total: number;
  active: number;
  deleted: number;
}

interface VersionHeaderProps {
  stats: VersionStats;
  onCreateClick: () => void;
}

export function VersionHeader({ stats, onCreateClick }: VersionHeaderProps) {
  return (
    <div className="relative">
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-600/20 to-cyan-700/20 backdrop-blur-sm border border-teal-500/30 shadow-2xl shadow-teal-500/25">
            <Monitor className="h-8 w-8 text-teal-400" />
          </div>
          <div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-white via-teal-100 to-cyan-200 bg-clip-text text-transparent">
              Version Management
            </h3>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-2 glass-effect px-3 py-1 rounded-lg border border-teal-500/30">
                <Film className="h-4 w-4 text-teal-400" />
                <span className="text-teal-300 text-sm font-medium">
                  {stats.total} total versions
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
            <p className="text-gray-400 text-sm mt-1">
              Manage movie formats and versions (2D, 3D, IMAX, etc.)
            </p>
          </div>
        </div>

        <Button
          onClick={onCreateClick}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold px-6 py-3 rounded-xl shadow-2xl shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300 transform hover:scale-105 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative flex items-center gap-3">
            <Plus className="h-5 w-5" />
            <span>Add Version</span>
            <Sparkles className="h-4 w-4" />
          </div>
        </Button>
      </div>
    </div>
  );
} 