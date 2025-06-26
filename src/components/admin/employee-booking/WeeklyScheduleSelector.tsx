"use client";

import { useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

interface WeeklyScheduleSelectorProps {
  availableDates: string[];
  selectedDate: string;
  onDateSelection: (date: string) => void;
}

export const WeeklyScheduleSelector = ({
  availableDates,
  selectedDate,
  onDateSelection,
}: WeeklyScheduleSelectorProps) => {
  // State for week navigation
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  // Helper functions for date formatting
  const formatDateForPicker = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getDateDayName = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
  };

  // Generate 7 days starting from a specific week offset
  const generate7DaysFromWeek = (weekOffset: number) => {
    const days = [];
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() + weekOffset * 7);

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      days.push(currentDate.toDateString());
    }

    return days;
  };

  const currentWeekDays = generate7DaysFromWeek(currentWeekOffset);

  // Navigation functions
  const goToPreviousWeek = () => {
    setCurrentWeekOffset(currentWeekOffset - 1);
  };

  const goToNextWeek = () => {
    setCurrentWeekOffset(currentWeekOffset + 1);
  };

  const goToCurrentWeek = () => {
    setCurrentWeekOffset(0);
  };

  // Get week range display
  const getWeekRangeDisplay = () => {
    const firstDay = new Date(currentWeekDays[0]);
    const lastDay = new Date(currentWeekDays[6]);

    const firstDayFormatted = `${firstDay
      .getDate()
      .toString()
      .padStart(2, "0")}/${(firstDay.getMonth() + 1)
      .toString()
      .padStart(2, "0")}`;
    const lastDayFormatted = `${lastDay
      .getDate()
      .toString()
      .padStart(2, "0")}/${(lastDay.getMonth() + 1)
      .toString()
      .padStart(2, "0")}/${lastDay.getFullYear()}`;

    return `${firstDayFormatted} - ${lastDayFormatted}`;
  };

  // Check if we can go to previous week (allow going back up to 1 week from today)
  const canGoPrevious = currentWeekOffset > -1;

  // Check if current week contains today
  const isCurrentWeek = currentWeekOffset === 0;

  return (
    <div className="mb-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Week range display */}
          <span className="text-xs text-gray-400 font-medium">
            {getWeekRangeDisplay()}
          </span>
          {/* Navigation buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={goToPreviousWeek}
              disabled={!canGoPrevious}
              className={`p-1.5 rounded-lg transition-all duration-200 ${
                canGoPrevious
                  ? "bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 hover:text-white border border-gray-600"
                  : "bg-gray-800/30 text-gray-600 cursor-not-allowed border border-gray-700/30"
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            {!isCurrentWeek && (
              <button
                onClick={goToCurrentWeek}
                className="px-2 py-1 text-[10px] font-semibold bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 hover:text-blue-300 rounded-md border border-blue-500/30 transition-all duration-200"
              >
                TODAY
              </button>
            )}
            <button
              onClick={goToNextWeek}
              className="p-1.5 rounded-lg transition-all duration-200 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 hover:text-white border border-gray-600"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 7-day grid */}
      <div className="grid grid-cols-7 gap-2">
        {currentWeekDays.map((date: string, index: number) => {
          const hasSchedules = availableDates.includes(date);
          const currentDate = new Date(date);
          const today = new Date();
          const isActualToday =
            currentDate.toDateString() === today.toDateString();

          return (
            <button
              key={date}
              onClick={() => onDateSelection(date)}
              disabled={!hasSchedules}
              className={`p-3 rounded-xl text-xs font-medium transition-all duration-300 border min-h-[80px] flex flex-col items-center justify-center ${
                selectedDate === date
                  ? "bg-gradient-to-br from-amber-500/40 to-amber-600/40 border-amber-400 text-amber-100 shadow-lg shadow-amber-500/30 transform scale-105"
                  : hasSchedules
                  ? "bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-600 text-gray-200 hover:border-amber-500/50 hover:text-amber-300 hover:shadow-lg hover:shadow-amber-500/20"
                  : "bg-gradient-to-br from-gray-900/60 to-gray-950/60 border-gray-700/30 text-gray-500 cursor-not-allowed opacity-50"
              }`}
            >
              <div className="text-center space-y-1">
                {isActualToday && (
                  <div className="text-[10px] font-bold text-blue-400 mb-1">
                    TODAY
                  </div>
                )}
                <div className="font-bold text-xs leading-tight">
                  {getDateDayName(date)}
                </div>
                <div className="text-[11px] opacity-90 leading-tight">
                  {formatDateForPicker(date)}
                </div>
                {!hasSchedules && (
                  <div className="text-[9px] text-red-400 mt-1">No shows</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
