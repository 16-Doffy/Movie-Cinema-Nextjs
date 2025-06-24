import { Clock, Calendar, Timer } from "lucide-react";
import { MovieInfoProps } from "./type";

export function MovieInfo({ movieInfo }: MovieInfoProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-2xl font-bold text-gradient">
        {movieInfo.name}
      </h3>
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          {movieInfo.duration}
        </span>
        <span className="flex items-center gap-2">
          <Timer className="w-4 h-4" />
          {movieInfo.showtime}
        </span>
        <span className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          {movieInfo.date}
        </span>
      </div>
      <div className="flex items-center gap-6">
        <p className="text-sm flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500"></span>
          Available: {movieInfo.availableSeats}
        </p>
        <p className="text-sm flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-primary"></span>
          Total: {movieInfo.totalSeats}
        </p>
      </div>
    </div>
  );
}