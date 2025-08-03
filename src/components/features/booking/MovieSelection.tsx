"use client";
import { Button } from "@/components/ui/button";
import { Film, Calendar, ArrowLeft, CheckCircle } from "lucide-react";
import { useEffect, useRef } from "react";

interface MovieSelectionProps {
  movies: any[];
  schedules: any[];
  schedulesTimeout: boolean;
  selectedDate: string | null;
  availableDates: string[];
  selectedMovie: any;
  selectedSchedule: any;
  onDateSelection: (date: string) => void;
  onMovieSelect: (movie: any) => void;
  onScheduleSelect: (schedule: any) => void;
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
  // Ref cho phần schedule selection
  const scheduleSectionRef = useRef<HTMLDivElement>(null);

  // Auto scroll to schedule section when movie is selected
  useEffect(() => {
    if (selectedMovie && scheduleSectionRef.current) {
      // Delay để đảm bảo DOM đã được render
      setTimeout(() => {
        scheduleSectionRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 100);
    }
  }, [selectedMovie]);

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

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("vi-VN");
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("vi-VN", { 
      hour: "2-digit", 
      minute: "2-digit" 
    });
  };

  const movieList = Array.isArray(movies) ? movies : [];

  return (
    <div className="p-4 sm:p-8 bg-card border border-border backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 text-foreground">
        <div className="p-1.5 sm:p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <Film className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
        </div>
        Select Movie
      </h2>
      
      <div className="space-y-4 sm:space-y-6">
        {/* Movie Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {movieList.length > 0 ? (
            movieList.map((movie, index) => (
              <div
                key={movie.id}
                className={`p-3 sm:p-4 cursor-pointer transition-all duration-300 border-2 rounded-lg ${
                  selectedMovie?.id === movie.id
                    ? "border-primary ring-2 ring-primary bg-gradient-to-br from-primary/20 to-gray-900/60"
                    : "border-transparent hover:shadow-md bg-gradient-to-br from-gray-800/60 to-gray-900/60"
                }`}
                onClick={() => onMovieSelect(movie)}
              >
                {/* Only render image if thumbnail or banner exists */}
                {(movie.thumbnail || movie.banner) && (
                  <img
                    src={movie.thumbnail || movie.banner}
                    alt={movie.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="font-semibold text-lg mb-2 text-white">{movie.name}</h3>
                <p className="text-gray-400 text-sm mb-2">{movie.nation || ''}</p>
                <p className="text-gray-500 text-sm">{movie.duration} minutes</p>
                
                {/* Mobile: Show schedule info directly in movie card */}
                {selectedMovie?.id === movie.id && (
                  <div className="mt-3 sm:hidden animate-in slide-in-from-bottom-2 duration-300">
                    {/* Date Selection */}
                    {availableDates.length > 0 && (
                      <div className="mb-3 animate-in fade-in duration-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-400 font-medium">Date:</span>
                        </div>
                        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
                          {availableDates.map((date, index) => (
                            <button
                              key={date}
                              onClick={(e) => {
                                e.stopPropagation();
                                onDateSelection(date);
                              }}
                              className={`flex-shrink-0 px-2 py-1 rounded text-xs font-medium transition-all duration-300 border animate-in slide-in-from-left-2 duration-300 ${
                                selectedDate === date
                                  ? "bg-primary border-primary text-primary-foreground"
                                  : "bg-muted border-border text-muted-foreground hover:border-primary hover:text-primary"
                              }`}
                              style={{ animationDelay: `${index * 50}ms` }}
                            >
                              {formatDateForPicker(date)}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Schedule Selection - Show all schedules for selected date */}
                    {schedules.length > 0 && selectedDate && (
                      <div className="animate-in fade-in duration-300">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-400 font-medium">Showtime:</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          {schedules.map((schedule, index) => (
                            <div
                              key={schedule.id}
                              className={`p-1.5 cursor-pointer transition-all duration-300 bg-muted border rounded text-center hover:border-primary animate-in slide-in-from-bottom-2 duration-300 ${
                                selectedSchedule?.id === schedule.id
                                  ? "border-primary bg-primary/10"
                                  : "border-border"
                              }`}
                              style={{ animationDelay: `${index * 100}ms` }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onScheduleSelect(schedule);
                              }}
                            >
                              <p className="text-xs text-gray-400">
                                {formatTime(new Date(schedule.start_movie_time))}
                              </p>
                              {selectedSchedule?.id === schedule.id && (
                                <CheckCircle className="h-2.5 w-2.5 text-primary mx-auto mt-0.5" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* No schedules at all message */}
                    {selectedDate && schedules.length === 0 && (
                      <div className="text-center py-2 text-gray-400 text-xs animate-in fade-in duration-300">
                        No showtimes available for this date
                      </div>
                    )}

                    {/* Mobile: Show Next button when both date and schedule are selected */}
                    {selectedDate && selectedSchedule && (
                      <div className="mt-3 animate-in fade-in duration-300">
                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNext();
                          }}
                          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 px-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] text-xs"
                        >
                          Next: Choose Seats
                          <ArrowLeft className="h-3 w-3 ml-1 rotate-180" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Desktop: Show check icon */}
                {selectedMovie?.id === movie.id && (
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-2 hidden sm:block" />
                )}
              </div>
            ))
          ) : (
            <div className="text-gray-400 col-span-3">No movies available</div>
          )}
        </div>

        {/* Schedule Selection - Hidden on mobile, visible on desktop */}
        {selectedMovie && (
          <div 
            ref={scheduleSectionRef}
            className="p-4 sm:p-6 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-gray-700/50 rounded-lg animate-in slide-in-from-bottom-4 duration-500 hidden sm:block"
          >
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 text-white">
              Select showtime for {selectedMovie.name}
            </h3>
            
            {availableDates.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs text-gray-400 font-medium">
                    Select date
                  </span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {availableDates.map((date) => (
                    <button
                      key={date}
                      onClick={() => onDateSelection(date)}
                                          className={`flex-shrink-0 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs font-medium transition-all duration-300 border ${
                      selectedDate === date
                        ? "bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "bg-muted border-border text-muted-foreground hover:border-primary hover:text-primary"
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

            {schedules.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs text-gray-400 font-medium">
                    Select showtime
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className={`p-2 sm:p-3 cursor-pointer transition-all duration-300 bg-muted border rounded-lg hover:border-primary hover:shadow-lg hover:shadow-primary/10 ${
                        selectedSchedule?.id === schedule.id
                          ? "border-primary shadow-lg shadow-primary/20 bg-primary/10"
                          : "border-border"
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
                          <CheckCircle className="h-3 w-3 text-primary mx-auto mt-1" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Desktop: Show Next button at bottom */}
      <div className="mt-6 flex gap-3 hidden sm:flex">
        <Button
          onClick={onNext}
          disabled={!selectedMovie || !selectedSchedule}
          className="flex-1 bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-primary-foreground font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
        >
          Next: Choose Seats
          <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
        </Button>
      </div>
    </div>
  );
}; 
