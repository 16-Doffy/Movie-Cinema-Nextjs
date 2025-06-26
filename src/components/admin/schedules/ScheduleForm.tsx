"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// Using native select for cinema room selection
import {
  SearchableMultiSelect,
  SelectOption,
} from "@/components/ui/SearchableMultiSelect";
import { X } from "lucide-react";
import { Schedule } from "@/api/types";
import { CreateScheduleDto, UpdateScheduleDto } from "@/api/modules/schedules";
import { movieServerApi } from "@/api/modules/movies-server";
import { cinemaRoomsApi } from "@/api/modules/cinema-rooms";
import { Movie, movieApi, Version } from "@/api/modules/movies";
import { CinemaRoom } from "@/api/types";

interface ScheduleFormProps {
  schedule?: Schedule | null;
  onSubmit: (data: CreateScheduleDto | UpdateScheduleDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function ScheduleForm({
  schedule,
  onSubmit,
  onCancel,
  loading,
}: ScheduleFormProps) {
  const [formData, setFormData] = useState<{
    movie_id: number;
    cinema_room_id: number;
    start_movie_time: string;
    end_movie_time: string;
    id_Version: string;
  }>({
    movie_id: schedule?.movie.id || 0,
    cinema_room_id: schedule?.cinema_room_id || 0,
    start_movie_time: schedule?.start_movie_time
      ? new Date(schedule.start_movie_time).toISOString().slice(0, 16)
      : "",
    end_movie_time: schedule?.end_movie_time
      ? new Date(schedule.end_movie_time).toISOString().slice(0, 16)
      : "",
    id_Version: schedule?.version?.id?.toString() || "",
  });

  const [movies, setMovies] = useState<Movie[]>([]);
  const [cinemaRooms, setCinemaRooms] = useState<CinemaRoom[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [formLoading, setFormLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedMovieIds, setSelectedMovieIds] = useState<number[]>(
    schedule?.movie.id ? [schedule.movie.id] : []
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        setFormLoading(true);

        // Fetch movies and cinema rooms
        const [moviesData, roomsData] = await Promise.all([
          movieServerApi.getAllMovies(),
          cinemaRoomsApi.getAll(),
        ]);
        setMovies(moviesData || []);
        setCinemaRooms(roomsData || []);

        // Load versions for the initially selected movie (if editing)
        if (schedule?.movie.id) {
          const versionsData = await movieApi.getMovieVersions(
            schedule.movie.id
          );
          setVersions(versionsData || []);
        }
      } catch (error) {
        console.error("Error fetching form data:", error);
      } finally {
        setFormLoading(false);
      }
    };

    fetchData();
  }, [schedule?.movie.id]);

  // Fetch versions when movie selection changes
  useEffect(() => {
    const fetchMovieVersions = async () => {
      if (formData.movie_id > 0) {
        try {
          const versionsData = await movieApi.getMovieVersions(
            formData.movie_id
          );
          setVersions(versionsData || []);
          // Reset version selection when movie changes
          if (!schedule || schedule.movie.id !== formData.movie_id) {
            setFormData((prev) => ({ ...prev, id_Version: "" }));
          }
        } catch (error) {
          console.error("Error fetching movie versions:", error);
          setVersions([]);
        }
      } else {
        setVersions([]);
        setFormData((prev) => ({ ...prev, id_Version: "" }));
      }
    };

    fetchMovieVersions();
  }, [formData.movie_id, schedule]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.movie_id) {
      newErrors.movie_id = "Movie is required";
    }
    if (!formData.cinema_room_id) {
      newErrors.cinema_room_id = "Cinema room is required";
    }
    if (!formData.id_Version || formData.id_Version.trim() === "") {
      newErrors.id_Version = "Version is required";
    }
    if (!formData.start_movie_time) {
      newErrors.start_movie_time = "Start time is required";
    }
    if (!formData.end_movie_time) {
      newErrors.end_movie_time = "End time is required";
    }
    if (formData.start_movie_time && formData.end_movie_time) {
      const startTime = new Date(formData.start_movie_time);
      const endTime = new Date(formData.end_movie_time);
      if (endTime <= startTime) {
        newErrors.end_movie_time = "End time must be after start time";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const submitData = {
      movie_id: Number(formData.movie_id),
      cinema_room_id: Number(formData.cinema_room_id),
      id_Version: Number(formData.id_Version),
      start_movie_time: new Date(formData.start_movie_time),
      end_movie_time: new Date(formData.end_movie_time),
    };

    await onSubmit(submitData);
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  if (formLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            <div className="text-center">Loading form data...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-semibold">
            {schedule ? "Edit Schedule" : "Create Schedule"}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Movie Selection */}
            <div className="space-y-2">
              <Label htmlFor="movie_id">Movie *</Label>
              <SearchableMultiSelect
                options={movies.map((movie) => ({
                  id: movie.id,
                  label: movie.name,
                  sublabel: `Duration: ${movie.duration} min | ${movie.nation}`,
                }))}
                selectedIds={selectedMovieIds}
                onSelectionChange={(ids) => {
                  setSelectedMovieIds(ids);
                  // Since this is single selection for schedule, take the first/last selected
                  const selectedId = ids[ids.length - 1] || 0;
                  handleInputChange("movie_id", selectedId);
                  // If multiple are selected, keep only the latest one
                  if (ids.length > 1) {
                    setSelectedMovieIds([selectedId]);
                  }
                }}
                placeholder="Search and select a movie..."
                searchPlaceholder="Search movies by name..."
                maxHeight="max-h-48"
              />
              {errors.movie_id && (
                <p className="text-sm text-red-500">{errors.movie_id}</p>
              )}
            </div>

            {/* Cinema Room Selection */}
            <div className="space-y-2">
              <Label htmlFor="cinema_room_id">Cinema Room *</Label>
              <select
                id="cinema_room_id"
                value={formData.cinema_room_id.toString()}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  handleInputChange("cinema_room_id", e.target.value)
                }
                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.cinema_room_id ? "border-red-500" : ""
                }`}
              >
                <option value="">
                  {cinemaRooms.length === 0
                    ? "No cinema rooms available"
                    : "Select a cinema room"}
                </option>
                {cinemaRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.id}-{room.cinema_room_name}
                  </option>
                ))}
              </select>

              {errors.cinema_room_id && (
                <p className="text-sm text-red-500">{errors.cinema_room_id}</p>
              )}
            </div>

            {/* Version Selection */}
            <div className="space-y-2">
              <Label htmlFor="id_Version">Version *</Label>
              <select
                id="id_Version"
                value={formData.id_Version?.toString() || ""}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  handleInputChange(
                    "id_Version",
                    e.target.value === "" ? "" : e.target.value
                  )
                }
                disabled={!formData.movie_id || versions.length === 0}
                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.id_Version ? "border-red-500" : ""
                }`}
              >
                <option value="">
                  {!formData.movie_id
                    ? "Select a movie first"
                    : versions.length === 0
                    ? "No versions available for this movie"
                    : "Select a version"}
                </option>
                {versions.map((version) => (
                  <option key={version.id} value={version.id.toString()}>
                    {version.name}
                  </option>
                ))}
              </select>
              {errors.id_Version && (
                <p className="text-sm text-red-500">{errors.id_Version}</p>
              )}
            </div>

            {/* Start Time */}
            <div className="space-y-2">
              <Label htmlFor="start_movie_time">Start Time *</Label>
              <Input
                id="start_movie_time"
                type="datetime-local"
                value={formData.start_movie_time}
                onChange={(e) =>
                  handleInputChange("start_movie_time", e.target.value)
                }
                className={errors.start_movie_time ? "border-red-500" : ""}
              />
              {errors.start_movie_time && (
                <p className="text-sm text-red-500">
                  {errors.start_movie_time}
                </p>
              )}
            </div>

            {/* End Time */}
            <div className="space-y-2">
              <Label htmlFor="end_movie_time">End Time *</Label>
              <Input
                id="end_movie_time"
                type="datetime-local"
                value={formData.end_movie_time}
                onChange={(e) =>
                  handleInputChange("end_movie_time", e.target.value)
                }
                className={errors.end_movie_time ? "border-red-500" : ""}
              />
              {errors.end_movie_time && (
                <p className="text-sm text-red-500">{errors.end_movie_time}</p>
              )}
            </div>

            {/* Form Actions */}
            <div className="flex gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Saving..." : schedule ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
