"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Film,
  Monitor,
  Globe,
  Timer,
  Info,
  Users,
} from "lucide-react";
import { Schedule } from "@/api/types";
import { formatDate, formatTime } from "@/lib/utils";

interface ScheduleDetailsProps {
  schedule: Schedule;
  onClose: () => void;
}

export default function ScheduleDetails({
  schedule,
  onClose,
}: ScheduleDetailsProps) {
  const getStatusBadge = () => {
    const now = new Date();
    const startTime = new Date(schedule.start_movie_time);
    const endTime = new Date(schedule.end_movie_time);

    if (now < startTime) {
      return (
        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 px-3 py-1">
          Upcoming
        </Badge>
      );
    } else if (now >= startTime && now <= endTime) {
      return (
        <Badge className="bg-green-500/20 text-green-300 border-green-500/30 px-3 py-1">
          Now Playing
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-500/20 text-gray-300 border-gray-500/30 px-3 py-1">
          Completed
        </Badge>
      );
    }
  };

  const getDuration = () => {
    const start = new Date(schedule.start_movie_time);
    const end = new Date(schedule.end_movie_time);
    const durationMs = end.getTime() - start.getTime();
    const durationMinutes = Math.round(durationMs / (1000 * 60));
    return durationMinutes;
  };

  const formatDateTime = (dateTime: string | Date) => {
    const date = new Date(dateTime);
    return {
      date: date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    };
  };

  const startDateTime = formatDateTime(schedule.start_movie_time);
  const endDateTime = formatDateTime(schedule.end_movie_time);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[95vh] overflow-hidden bg-gray-800 border-gray-700">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600/20 rounded-lg">
                <Info className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-2xl text-white">
                  Schedule Details
                </CardTitle>
                <p className="text-gray-400 mt-1">
                  Complete schedule information
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {getStatusBadge()}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-gray-400 hover:text-white h-8 w-8 p-0"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {/* Content */}
        <div className="max-h-[calc(95vh-200px)] overflow-y-auto">
          <CardContent className="p-6 space-y-6">
            {/* Movie Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-400">
                <Film className="h-5 w-5" />
                <h3 className="text-lg font-semibold text-white">
                  Movie Information
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-7">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-400">Movie Title</p>
                    <p className="text-white font-medium">
                      {schedule.movie.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Movie ID</p>
                    <p className="text-gray-300">#{schedule.movie.id}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-400">
                <Calendar className="h-5 w-5" />
                <h3 className="text-lg font-semibold text-white">
                  Schedule Information
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-7">
                {/* Start Time */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-400" />
                    <p className="text-sm text-gray-400">Start Time</p>
                  </div>
                  <div className="pl-6">
                    <p className="text-white font-medium">
                      {startDateTime.date}
                    </p>
                    <p className="text-green-300 text-lg font-bold">
                      {startDateTime.time}
                    </p>
                  </div>
                </div>

                {/* End Time */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-orange-400" />
                    <p className="text-sm text-gray-400">End Time</p>
                  </div>
                  <div className="pl-6">
                    <p className="text-white font-medium">{endDateTime.date}</p>
                    <p className="text-orange-300 text-lg font-bold">
                      {endDateTime.time}
                    </p>
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-purple-400" />
                    <p className="text-sm text-gray-400">Total Duration</p>
                  </div>
                  <div className="pl-6">
                    <p className="text-purple-300 text-lg font-bold">
                      {getDuration()} minutes
                    </p>
                  </div>
                </div>

                {/* Cinema Room */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-purple-400" />
                    <p className="text-sm text-gray-400">Cinema Room</p>
                  </div>
                  <div className="pl-6">
                    <p className="text-white font-medium">
                      Room {schedule.cinema_room_id}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Version Information */}
            {schedule.version && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-purple-400">
                  <Monitor className="h-5 w-5" />
                  <h3 className="text-lg font-semibold text-white">
                    Version & Format
                  </h3>
                </div>
                <div className="pl-7">
                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 px-4 py-2 text-base">
                    {schedule.version.name}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-700 p-6 bg-gray-800/50">
          <div className="flex justify-end">
            <Button
              onClick={onClose}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6"
            >
              Close Details
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
