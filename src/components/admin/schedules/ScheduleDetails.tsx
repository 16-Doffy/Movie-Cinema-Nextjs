"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Calendar, Clock, MapPin, Film, Video } from "lucide-react";
import { Schedule } from "@/api/types";
import { formatDate, formatTime } from "@/lib/utils";

interface ScheduleDetailsProps {
  schedule: Schedule;
  onClose: () => void;
}

export default function ScheduleDetails({ schedule, onClose }: ScheduleDetailsProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">Schedule Details</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Movie Information */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Film className="h-5 w-5 text-primary" />
              {schedule.movie.name}
            </div>
            <p className="text-sm text-muted-foreground">Movie ID: {schedule.movie.id}</p>
          </div>

          {/* Schedule Information */}
          <div className="space-y-4">
            <h3 className="font-semibold text-base">Schedule Information</h3>
            
            {/* Date */}
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Date</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(schedule.start_movie_time)}
                </p>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Showtime</p>
                <p className="text-sm text-muted-foreground">
                  {formatTime(schedule.start_movie_time)} - {formatTime(schedule.end_movie_time)}
                </p>
              </div>
            </div>

            {/* Cinema Room */}
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Cinema Room</p>
                <p className="text-sm text-muted-foreground">
                  Room {schedule.cinema_room_id}
                </p>
              </div>
            </div>
          </div>

          {/* Version Information */}
          {schedule.version && (
            <div className="space-y-3">
              <h3 className="font-semibold text-base">Version</h3>
              <div className="flex items-center gap-3">
                <Video className="h-4 w-4 text-muted-foreground" />
                <div>
                  <Badge variant="secondary" className="text-xs">
                    {schedule.version.name}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    Version ID: {schedule.version.id}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end pt-4">
            <Button onClick={onClose}>
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 