"use client";
import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, MapPin } from "lucide-react";

import { format } from "date-fns";
import { enUS } from "date-fns/locale/en-US";

interface MovieScheduleContainerProps {
  movies: any[];
  schedules: any;
  schedulesTimeout: any;
  selectedDate: string;
  availableDates: string[];
  selectedMovie: any;
  selectedSchedule: any;
  onDateSelection: (date: string) => void;
  onMovieSelect: (movie: any) => void;
  onScheduleSelect: (schedule: any) => void;
  onNext: () => void;
}

export function MovieScheduleContainer({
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
}: MovieScheduleContainerProps) {
  const [selectedDateState, setSelectedDateState] = useState(selectedDate);

  const handleDateChange = (date: string) => {
    setSelectedDateState(date);
    onDateSelection(date);
  };

  const canProceed = selectedMovie && selectedSchedule;

  return (
    <div className="space-y-6">
      {/* Movie Selection */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white">Select Movie</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {movies.map((movie) => (
            <Card
              key={movie.id}
              className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                selectedMovie?.id === movie.id
                  ? "ring-2 ring-blue-500 bg-blue-900/20"
                  : "bg-gray-800/50 hover:bg-gray-700/50"
              }`}
              onClick={() => onMovieSelect(movie)}
            >
              <CardContent className="p-4">
                <div className="aspect-[2/3] bg-gray-700 rounded-lg mb-3"></div>
                <h3 className="font-semibold text-white mb-2">{movie.name}</h3>
                <p className="text-gray-400 text-sm">{movie.duration} minutes</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Date Selection */}
      {selectedMovie && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white">Select Date</h3>
          <div className="flex flex-wrap gap-2">
            {availableDates.map((date) => (
              <Button
                key={date}
                variant={selectedDateState === date ? "default" : "outline"}
                onClick={() => handleDateChange(date)}
                className="text-sm"
              >
                <Calendar className="w-4 h-4 mr-2" />
                {format(new Date(date), "MM/dd/yyyy", { locale: enUS })}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Schedule Selection */}
      {selectedMovie && selectedDateState && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white">Select Showtime</h3>
          {schedules.loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading showtimes...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {schedules.schedules.map((schedule: any) => (
                <Card
                  key={schedule.id}
                  className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
                    selectedSchedule?.id === schedule.id
                      ? "ring-2 ring-blue-500 bg-blue-900/20"
                      : "bg-gray-800/50 hover:bg-gray-700/50"
                  }`}
                  onClick={() => onScheduleSelect(schedule)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-white font-semibold">
                        {format(new Date(schedule.start_movie_time), "HH:mm")}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-400 text-sm">
                      <MapPin className="w-4 h-4 mr-1" />
                      {schedule.cinemaRoom?.name || "Cinema Hall"}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Next Button */}
      {canProceed && (
        <div className="flex justify-end">
          <Button onClick={onNext} className="px-8 py-2">
            Continue
          </Button>
        </div>
      )}
    </div>
  );
}