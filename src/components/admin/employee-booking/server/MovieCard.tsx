import { Card } from "@/components/ui/card";
import { Clock, Film } from "lucide-react";
import type { EmployeeBookingMovie } from "@/types";

interface MovieCardProps {
  movie: EmployeeBookingMovie;
  isSelected?: boolean;
}

// Server Component - No interactivity, great for SEO
export function MovieCard({ movie, isSelected = false }: MovieCardProps) {
  return (
    <Card className={`bg-gradient-to-br from-gray-900/60 to-black/60 border border-gray-700/50 backdrop-blur-sm rounded-xl ${
      isSelected ? "ring-2 ring-red-500 shadow-2xl shadow-red-500/20 bg-gradient-to-br from-red-900/30 to-gray-900/60" : ""
    }`}>
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div className="relative w-16 h-22 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
            <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent"></div>
            <img src={movie.thumbnail} alt={`${movie.name} poster`} />
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-bold text-lg text-white">
                {movie.name}
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-red-400" />
                <p className="text-xs text-gray-300">
                  {movie.duration} min
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Film className="h-3.5 w-3.5 text-amber-400" />
                <p className="text-xs text-gray-300">
                  Now Showing
                </p>
              </div>
            </div>
            {movie.description && (
              <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                {movie.description}
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
} 