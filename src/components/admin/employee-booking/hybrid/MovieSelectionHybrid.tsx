import { Card } from "@/components/ui/card";
import { Film } from "lucide-react";
import { MovieSelectionClient } from "./MovieSelectionClient";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
} from "@/api/types";

interface MovieSelectionHybridProps {
  movies: EmployeeBookingMovie[];
  schedules: EmployeeBookingSchedule[];
  schedulesTimeout: boolean;
  selectedDate: string;
  availableDates: string[];
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  onDateSelection: (date: string) => void;
  onMovieSelect: (movie: EmployeeBookingMovie) => void;
  onScheduleSelect: (schedule: EmployeeBookingSchedule) => void;
  onNext: () => void;
}

// Hybrid Component - Server Component wrapper with Client Component interactivity
export function MovieSelectionHybrid({
  movies,
  schedules,
  schedulesTimeout,
  selectedDate,
  availableDates,
  selectedMovie,
  selectedSchedule,
  onDateSelection,
  onMovieSelect,
  onScheduleSelect,
  onNext,
}: MovieSelectionHybridProps) {
  return (
    <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      {/* Server Component - Static header for SEO */}
      <header className="mb-6">
        <h2 className="text-xl font-bold flex items-center gap-3 text-white">
          <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
            <Film className="h-5 w-5 text-white" />
          </div>
          Select Movie
        </h2>
        {/* SEO-friendly content */}
        <div className="hidden">
          <p>Choose from {movies.length} available movies currently showing. Select your preferred movie and showtime.</p>
        </div>
      </header>

      {/* Client Component - Interactive movie selection */}
      <MovieSelectionClient
        movies={movies}
        schedules={schedules}
        schedulesTimeout={schedulesTimeout}
        selectedDate={selectedDate}
        availableDates={availableDates}
        selectedMovie={selectedMovie}
        selectedSchedule={selectedSchedule}
        onDateSelection={onDateSelection}
        onMovieSelect={onMovieSelect}
        onScheduleSelect={onScheduleSelect}
        onNext={onNext}
      />
    </Card>
  );
} 
