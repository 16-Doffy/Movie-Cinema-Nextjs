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
    <div className="p-8 bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm rounded-2xl shadow-2xl w-full max-w-none">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
        <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl">
          <Film className="h-5 w-5 text-white" />
        </div>
        Chọn phim
      </h2>
      
      <div className="space-y-6">
        {/* Movie Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {movieList.length > 0 ? (
            movieList.map((movie, index) => (
              <div
                key={movie.id}
                className={`p-4 cursor-pointer transition-all duration-300 border-2 rounded-lg ${
                  selectedMovie?.id === movie.id
                    ? "border-blue-500 ring-2 ring-blue-500 bg-gradient-to-br from-blue-900/30 to-gray-900/60"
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
                <p className="text-gray-500 text-sm">{movie.duration} phút</p>
                {selectedMovie?.id === movie.id && (
                  <CheckCircle className="h-5 w-5 text-blue-400 mt-2" />
                )}
              </div>
            ))
          ) : (
            <div className="text-gray-400 col-span-3">Không có phim nào</div>
          )}
        </div>

        {/* Schedule Selection */}
        {selectedMovie && (
          <div 
            ref={scheduleSectionRef}
            className="p-6 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-gray-700/50 rounded-lg animate-in slide-in-from-bottom-4 duration-500"
          >
            <h3 className="text-lg font-semibold mb-4 text-white">
              Chọn suất chiếu cho {selectedMovie.name}
            </h3>
            
            {availableDates.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs text-gray-400 font-medium">
                    Chọn ngày
                  </span>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {availableDates.map((date) => (
                    <button
                      key={date}
                      onClick={() => onDateSelection(date)}
                      className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 border ${
                        selectedDate === date
                          ? "bg-gradient-to-br from-blue-500/30 to-blue-600/30 border-blue-500/50 text-blue-200 shadow-lg shadow-blue-500/20"
                          : "bg-gradient-to-br from-gray-800/60 to-gray-900/60 border-gray-700/50 text-gray-300 hover:border-blue-500/30 hover:text-blue-300"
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
                    Chọn suất chiếu
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className={`p-3 cursor-pointer transition-all duration-300 bg-gradient-to-br from-gray-800/60 to-gray-900/60 border rounded-lg hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 ${
                        selectedSchedule?.id === schedule.id
                          ? "border-blue-500 shadow-lg shadow-blue-500/20 bg-gradient-to-br from-blue-900/30 to-gray-900/60"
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
                          <CheckCircle className="h-3 w-3 text-blue-400 mx-auto mt-1" />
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
      
      <div className="mt-6 flex gap-3">
        <Button
          onClick={onNext}
          disabled={!selectedMovie || !selectedSchedule}
          className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:hover:scale-100"
        >
          Tiếp theo: Chọn ghế
          <ArrowLeft className="h-5 w-5 ml-2 rotate-180" />
        </Button>
      </div>
    </div>
  );
}; 
