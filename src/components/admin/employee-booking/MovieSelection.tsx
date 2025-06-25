import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  Film,
} from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import type {
  EmployeeBookingMovie,
  EmployeeBookingSchedule,
} from "@/types";

interface MovieSelectionProps {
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

export const MovieSelection = ({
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
}: MovieSelectionProps) => {
  // Helper functions for date formatting
  const formatDateForPicker = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getDateDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
        <div className="p-2 bg-gradient-to-br from-red-600 to-red-800 rounded-xl">
          <Film className="h-5 w-5 text-white" />
        </div>
        Select Movie
      </h2>
      <div className="space-y-4">
        {movies.map((movie, index) => (
          <Card
            key={movie.id}
            className={`group cursor-pointer transition-all duration-500 bg-gradient-to-br from-gray-900/60 to-black/60 border border-gray-700/50 hover:border-red-500/50 hover:shadow-2xl hover:shadow-red-500/10 backdrop-blur-sm rounded-xl transform hover:-translate-y-1 ${
              selectedMovie?.id === movie.id
                ? "ring-2 ring-red-500 shadow-2xl shadow-red-500/20 bg-gradient-to-br from-red-900/30 to-gray-900/60"
                : ""
            }`}
            style={{
              animationDelay: `${index * 100}ms`,
              animation: "fadeInUp 0.5s ease-out forwards",
            }}
          >
            <div
              className="p-4"
              onClick={() => onMovieSelect(movie)}
            >
              <div className="flex items-start gap-4">
                <div className="relative w-16 h-22 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent"></div>
                  <img src={movie.thumbnail} alt="Movie Thumbnail" />
                  {selectedMovie?.id === movie.id && (
                    <div className="absolute inset-0 bg-red-500/20 backdrop-blur-sm flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-red-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold text-lg text-white group-hover:text-red-200 transition-colors">
                      {movie.name}
                    </h3>
                    {selectedMovie?.id === movie.id && (
                      <div className="p-1.5 bg-red-500/20 rounded-full flex-shrink-0">
                        <CheckCircle className="h-4 w-4 text-red-400" />
                      </div>
                    )}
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

            {/* Schedule Selection - Expanded when movie is selected */}
            {selectedMovie?.id === movie.id && (
              <div className="border-t border-gray-700/50 p-4 bg-gradient-to-br from-gray-900/40 to-black/40">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="h-4 w-4 text-amber-400" />
                  <h4 className="font-semibold text-amber-300 text-sm">
                    Select Schedule
                  </h4>
                </div>

                {/* Date Picker */}
                {availableDates.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      <span className="text-xs text-gray-400 font-medium">
                        Choose Date
                      </span>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {availableDates.map((date) => (
                        <button
                          key={date}
                          onClick={() => onDateSelection(date)}
                          className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 border ${
                            selectedDate === date
                              ? "bg-gradient-to-br from-amber-500/30 to-amber-600/30 border-amber-500/50 text-amber-200 shadow-lg shadow-amber-500/20"
                              : "bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-gray-700/50 text-gray-300 hover:border-amber-500/30 hover:text-amber-300"
                          }`}
                        >
                          <div className="text-center">
                            <div className="font-bold">
                              {formatDateForPicker(date)}
                            </div>
                            <div className="text-xs opacity-75">
                              {getDateDayName(date)}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {schedules.length === 0 ? (
                  <div className="text-center py-4">
                    {schedulesTimeout ? (
                      <div>
                        <div className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-gray-500/20 to-gray-700/20 rounded-full mb-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                        </div>
                        <p className="text-gray-400 text-xs">
                          No schedules available for this movie
                        </p>
                      </div>
                    ) : (
                      <div>
                        <div className="inline-flex items-center justify-center w-8 h-8 bg-gradient-to-br from-amber-500/20 to-amber-700/20 rounded-full mb-2">
                          <div className="w-4 h-4 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                        <p className="text-gray-400 text-xs">
                          Loading schedules...
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {schedules.map((schedule) => (
                      <div
                        key={schedule.id}
                        className={`p-3 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border rounded-lg hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 ${
                          selectedSchedule?.id === schedule.id
                            ? "border-amber-500 shadow-lg shadow-amber-500/20 bg-gradient-to-br from-amber-900/30 to-gray-900/60"
                            : "border-gray-700/50"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onScheduleSelect(schedule);
                        }}
                      >
                        <div className="text-center">
                          <p className="text-xs text-gray-400 mb-1">
                            {formatDate(
                              new Date(schedule.start_movie_time)
                            )}
                          </p>
                          <p className="font-bold text-white text-sm">
                            {formatTime(
                              new Date(schedule.start_movie_time)
                            )}
                          </p>
                          {selectedSchedule?.id === schedule.id && (
                            <CheckCircle className="h-3 w-3 text-amber-400 mx-auto mt-1" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        <Button
          onClick={onNext}
          disabled={!selectedMovie || !selectedSchedule}
          className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
        >
          Next: Select Seats
          <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
        </Button>
      </div>
    </Card>
  );
}; 