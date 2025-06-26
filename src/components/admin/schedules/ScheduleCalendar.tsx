"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
// Removed complex Select imports to avoid conflicts - using simple HTML select instead
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Clock,
  MapPin,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import { Schedule } from "@/api/types";
import { formatTime } from "@/lib/utils";

interface ScheduleCalendarProps {
  schedules: Schedule[];
  movies: Array<{ id: number; name: string }>;
  onEdit: (schedule: Schedule) => void;
  onDelete: (id: number) => void;
  onView: (schedule: Schedule) => void;
}

export default function ScheduleCalendar({
  schedules,
  movies,
  onEdit,
  onDelete,
  onView,
}: ScheduleCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMovieId, setSelectedMovieId] = useState<string>("all");
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  // Get current month's first and last day
  const monthStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  const monthEnd = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );

  // Filter schedules by selected movie
  const filteredSchedules = useMemo(() => {
    return schedules.filter((schedule) => {
      const movieMatch =
        selectedMovieId === "all" ||
        schedule.movie.id.toString() === selectedMovieId;
      const scheduleDate = new Date(schedule.start_movie_time);
      const dateMatch = scheduleDate >= monthStart && scheduleDate <= monthEnd;
      return movieMatch && dateMatch;
    });
  }, [schedules, selectedMovieId, monthStart, monthEnd]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const days = [];
    const firstDayOfWeek = monthStart.getDay();

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= monthEnd.getDate(); day++) {
      days.push(
        new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
      );
    }

    return days;
  }, [currentDate, monthStart, monthEnd]);

  // Get schedules for a specific day, sorted by time (AM to PM)
  const getSchedulesForDay = (date: Date) => {
    return filteredSchedules
      .filter((schedule) => {
        const scheduleDate = new Date(schedule.start_movie_time);
        return (
          scheduleDate.getDate() === date.getDate() &&
          scheduleDate.getMonth() === date.getMonth() &&
          scheduleDate.getFullYear() === date.getFullYear()
        );
      })
      .sort((a, b) => {
        // Sort by start time (AM to PM)
        const timeA = new Date(a.start_movie_time).getTime();
        const timeB = new Date(b.start_movie_time).getTime();
        return timeA - timeB;
      });
  };

  // Get schedules for a specific time period on a specific day
  const getSchedulesForTimePeriod = (
    date: Date,
    startHour: number,
    endHour: number
  ) => {
    return getSchedulesForDay(date).filter((schedule) => {
      const scheduleDate = new Date(schedule.start_movie_time);
      const scheduleHour = scheduleDate.getHours();
      return scheduleHour >= startHour && scheduleHour < endHour;
    });
  };

  // Generate 4-hour time periods
  const timePeriods = [
    { start: 6, end: 10, label: "Morning (6 AM - 10 AM)" },
    { start: 10, end: 14, label: "Midday (10 AM - 2 PM)" },
    { start: 14, end: 18, label: "Afternoon (2 PM - 6 PM)" },
    { start: 18, end: 22, label: "Evening (6 PM - 10 PM)" },
    { start: 22, end: 26, label: "Night (10 PM - 2 AM)" },
  ];

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + (direction === "next" ? 1 : -1),
        1
      )
    );
    // Clear expanded days when navigating to a new month
    setExpandedDays(new Set());
  };

  // Toggle day expansion
  const toggleDayExpansion = (date: Date) => {
    const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    const newExpandedDays = new Set(expandedDays);

    if (expandedDays.has(dateKey)) {
      newExpandedDays.delete(dateKey);
    } else {
      newExpandedDays.add(dateKey);
    }

    setExpandedDays(newExpandedDays);
  };

  // Check if a day is expanded
  const isDayExpanded = (date: Date) => {
    const dateKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    return expandedDays.has(dateKey);
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Format hour for display (12-hour format)
  const formatHour = (hour: number) => {
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";
    return `${hour - 12} PM`;
  };

  return (
    <div className="space-y-6">
      {/* Movie Filter */}
      <Card className="bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-gray-100">
            <Film className="h-5 w-5 text-blue-400" />
            Filter Schedules
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-gray-300 min-w-fit">
              Show schedules for:
            </label>
            <select
              value={selectedMovieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
              className="flex h-10 w-full max-w-sm rounded-lg border border-gray-600 bg-gray-800 text-gray-100 px-3 py-2 text-sm shadow-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="all">🎬 All Movies</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id.toString()}>
                  🎥 {movie.name}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card className="shadow-lg bg-gray-900 border-gray-700">
        <CardHeader className="bg-gradient-to-r from-gray-800 to-gray-700 border-b border-gray-600">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-gray-100">
              <Film className="h-6 w-6 text-blue-400" />
              Schedule Calendar
            </CardTitle>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth("prev")}
                className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h3 className="text-xl font-bold min-w-[220px] text-center text-gray-100 px-4 py-2 bg-gray-800 rounded-lg shadow-sm border border-gray-600">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth("next")}
                className="border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {/* Calendar Grid */}
          <div className="border border-gray-700 rounded-lg overflow-hidden bg-gray-900">
            {/* Day headers */}
            <div className="grid grid-cols-7 bg-gradient-to-r from-gray-800 to-gray-700 border-b border-gray-600">
              {dayNames.map((day) => (
                <div
                  key={day}
                  className="p-3 text-center font-semibold text-gray-200 border-r border-gray-600 last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days grid - Compact version */}
            <div className="grid grid-cols-7 divide-x divide-gray-700">
              {calendarDays.map((date, index) => {
                if (!date) {
                  return (
                    <div
                      key={index}
                      className="min-h-[200px] bg-gray-800/30"
                    ></div>
                  );
                }

                const daySchedules = getSchedulesForDay(date);
                const isExpanded = isDayExpanded(date);
                const displaySchedules = isExpanded
                  ? daySchedules
                  : daySchedules.slice(0, 3);
                const hasMoreSchedules = daySchedules.length > 3;

                return (
                  <div
                    key={index}
                    className={`${
                      isExpanded ? "min-h-[400px]" : "min-h-[200px]"
                    } bg-gray-900 hover:bg-gray-800/50 transition-all duration-300`}
                  >
                    <div className="h-full flex flex-col">
                      {/* Day number header */}
                      <div className="p-2 bg-gray-800 border-b border-gray-700">
                        <div className="text-sm font-bold text-center text-gray-100">
                          {date.getDate()}
                        </div>
                      </div>

                      {/* Schedules container */}
                      <div
                        className={`flex-1 p-1 space-y-1 ${
                          isExpanded ? "overflow-y-auto" : "overflow-hidden"
                        }`}
                      >
                        {displaySchedules.map((schedule, idx) => {
                          const colors = [
                            "bg-blue-600 text-blue-100",
                            "bg-green-600 text-green-100",
                            "bg-purple-600 text-purple-100",
                            "bg-orange-600 text-orange-100",
                            "bg-pink-600 text-pink-100",
                            "bg-indigo-600 text-indigo-100",
                          ];
                          const colorClass = colors[idx % colors.length];

                          return (
                            <div
                              key={schedule.id}
                              className={`${colorClass} rounded p-1.5 cursor-pointer hover:shadow-md transition-all duration-200 group text-xs`}
                              onClick={() => onView(schedule)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium truncate text-xs">
                                    {schedule.movie.name}
                                  </div>
                                  <div className="flex items-center gap-1 mt-0.5 text-xs opacity-90">
                                    <span>
                                      {formatTime(schedule.start_movie_time)}
                                    </span>
                                    <span>•</span>
                                    <span>R{schedule.cinema_room_id}</span>
                                  </div>
                                </div>

                                {/* Action buttons */}
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 ml-1">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-4 w-4 p-0 hover:bg-white/20"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onEdit(schedule);
                                    }}
                                  >
                                    <Edit className="h-2.5 w-2.5" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-4 w-4 p-0 hover:bg-red-500/20"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDelete(schedule.id);
                                    }}
                                  >
                                    <Trash2 className="h-2.5 w-2.5" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {/* Show more/less button */}
                        {hasMoreSchedules && (
                          <button
                            onClick={() => toggleDayExpansion(date)}
                            className="w-full text-xs text-blue-400 hover:text-blue-300 text-center py-2 bg-gray-800 hover:bg-gray-700 rounded transition-colors duration-200 border border-gray-600 hover:border-gray-500"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-3 w-3 inline mr-1" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3 inline mr-1" />+
                                {daySchedules.length - 3} More
                              </>
                            )}
                          </button>
                        )}

                        {/* Empty state */}
                        {daySchedules.length === 0 && (
                          <div className="text-xs text-gray-500 italic text-center py-2">
                            No schedules
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Calendar Legend */}
          <div className="mt-4 p-3 bg-gray-800 rounded-lg border border-gray-700">
            <div className="flex items-center justify-center gap-6 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded"></div>
                <span>Schedule</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-3 w-3" />
                <span>Click to view</span>
              </div>
              <div className="flex items-center gap-2">
                <Edit className="h-3 w-3" />
                <span>Hover to edit</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
