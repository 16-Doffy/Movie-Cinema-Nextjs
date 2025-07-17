import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, Clock, Film, Monitor } from "lucide-react";
import { WeeklyScheduleSelector } from "./WeeklyScheduleSelector";
import type { EmployeeBookingMovie, EmployeeBookingSchedule } from "@/api/types";
import { formatVietnameseDate, formatVietnameseTime } from "@/lib/utils";
import Image from "next/image";

interface MovieSelectionProps {
  movies: EmployeeBookingMovie[];
  schedules: EmployeeBookingSchedule[];
  schedulesTimeout: boolean;
  selectedDate: string;
  availableDates: string[];
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  getCinemaRoomName: (roomId: number) => string;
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
  getCinemaRoomName,
  onDateSelection,
  onMovieSelect,
  onScheduleSelect,
}: MovieSelectionProps) => {
  // Get version badge color based on version type
  const getVersionBadgeColor = (versionName?: string) => {
    if (!versionName) return "bg-gray-600/80 text-gray-100 border-gray-500/50";
    const name = versionName.toLowerCase();
    if (name.includes("3d"))
      return "bg-blue-600/80 text-blue-100 border-blue-500/50";
    if (name.includes("4dx"))
      return "bg-purple-600/80 text-purple-100 border-purple-500/50";
    if (name.includes("imax"))
      return "bg-red-600/80 text-red-100 border-red-500/50";
    if (name.includes("2d"))
      return "bg-green-600/80 text-green-100 border-green-500/50";
    return "bg-amber-600/80 text-amber-100 border-amber-500/50"; // Default color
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
        {movies.length === 0 ? (
          <div className="text-center py-16">
            <div className="relative mb-6">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-gray-700/30 to-gray-800/30 rounded-3xl shadow-2xl">
                <Film className="h-12 w-12 text-gray-500" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-amber-500/10 rounded-3xl blur-xl"></div>
            </div>
            <h3 className="text-2xl font-bold text-gray-300 mb-3">
              No Movies Available
            </h3>
            <p className="text-gray-400 text-lg font-medium mb-2">
              All movies are currently not showing
            </p>
            <p className="text-gray-500 max-w-md mx-auto">
              Movies may be outside their screening period or temporarily
              unavailable. Please check back later.
            </p>
          </div>
        ) : (
          movies.map((movie, index) => (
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
              <div className="p-4" onClick={() => onMovieSelect(movie)}>
                <div className="flex items-start gap-4">
                  <div className="relative w-16 h-22 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-t from-red-900/20 to-transparent"></div>
                    {movie.thumbnail ? (
                      <Image
                        src={movie.thumbnail}
                        alt="Movie Thumbnail"
                        fill
                        sizes="64px"
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          const fallback =
                            target.nextElementSibling as HTMLElement;
                          if (fallback) {
                            fallback.style.display = "flex";
                          }
                        }}
                      />
                    ) : null}
                    {/* Fallback when no image */}
                    <div
                      className={`w-full h-full flex items-center justify-center ${
                        movie.thumbnail ? "hidden" : "flex"
                      }`}
                      style={{ display: movie.thumbnail ? "none" : "flex" }}
                    >
                      <Film className="h-6 w-6 text-gray-400" />
                    </div>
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
                        <p className="text-xs text-gray-300">Now Showing</p>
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

                  {/* Weekly Schedule Selector */}
                  <WeeklyScheduleSelector
                    availableDates={availableDates}
                    selectedDate={selectedDate || ""}
                    onDateSelection={onDateSelection}
                  />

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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {schedules.map((schedule) => (
                        <div
                          key={schedule.id}
                          className={`p-4 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border rounded-xl hover:border-amber-500/50 hover:shadow-lg hover:shadow-amber-500/10 ${
                            selectedSchedule?.id === schedule.id
                              ? "border-amber-500 shadow-lg shadow-amber-500/20 bg-gradient-to-br from-amber-900/30 to-gray-900/60"
                              : "border-gray-700/50"
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onScheduleSelect(schedule);
                          }}
                        >
                          <div className="space-y-3">
                            {/* Header with version badge */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Monitor className="h-3.5 w-3.5 text-gray-400" />
                                <span className="text-xs text-gray-400 font-medium">
                                  {getCinemaRoomName(schedule.cinema_room_id)}
                                </span>
                              </div>
                              {schedule.version?.name && (
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] font-bold px-2 py-0.5 border ${getVersionBadgeColor(
                                    schedule.version.name
                                  )}`}
                                >
                                  {schedule.version.name}
                                </Badge>
                              )}
                            </div>

                            {/* Date and time in Vietnamese format */}
                            <div className="text-center space-y-1">
                              <p className="text-xs text-gray-400">
                                {formatVietnameseDate(
                                  schedule.start_movie_time
                                )}
                              </p>
                              <div className="flex items-center justify-center gap-2">
                                <p className="font-bold text-white text-sm">
                                  {formatVietnameseTime(
                                    schedule.start_movie_time
                                  )}
                                </p>
                                <span className="text-xs text-gray-500">-</span>
                                <p className="text-xs text-gray-300">
                                  {formatVietnameseTime(
                                    schedule.end_movie_time
                                  )}
                                </p>
                              </div>
                            </div>

                            {/* Selection indicator */}
                            {selectedSchedule?.id === schedule.id && (
                              <div className="flex justify-center">
                                <CheckCircle className="h-4 w-4 text-amber-400" />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </Card>
  );
};
