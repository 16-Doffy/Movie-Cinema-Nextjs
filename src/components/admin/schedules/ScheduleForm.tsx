"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  X,
  Calendar,
  Clock,
  Film,
  MapPin,
  Monitor,
  Save,
  Loader2,
} from "lucide-react";
import { Schedule } from "@/api/types";
import { CreateScheduleDto, UpdateScheduleDto } from "@/api/modules/schedules";

import { Movie, Version } from "@/api/modules/movies";
import { CinemaRoom } from "@/api/types";

interface ScheduleFormProps {
  schedule?: Schedule | null;
  onSubmit: (data: CreateScheduleDto | UpdateScheduleDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  movies: Movie[];
  cinemaRooms: CinemaRoom[];
}

export default function ScheduleForm({
  schedule,
  onSubmit,
  onCancel,
  loading,
  movies,
  cinemaRooms,
}: ScheduleFormProps) {
  const [formData, setFormData] = useState({
    movie_id: schedule?.movie.id || 0,
    cinema_room_id: schedule?.cinema_room_id || 0,
    start_movie_time: schedule?.start_movie_time
      ? new Date(schedule.start_movie_time).toISOString().slice(0, 16)
      : "",
    end_movie_time: schedule?.end_movie_time
      ? new Date(schedule.end_movie_time).toISOString().slice(0, 16)
      : "",
    id_Version: schedule?.version?.id || 0,
  });

  const [versions, setVersions] = useState<Version[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  // Load initial versions for selected movie
  useEffect(() => {
    if (formData.movie_id > 0) {
      const selectedMovie = movies.find((m) => m.id === formData.movie_id);
      setVersions(selectedMovie?.versions || []);
    }
  }, [formData.movie_id, movies]);

  // Initialize versions when editing a schedule
  useEffect(() => {
    if (schedule && movies.length > 0) {
      const selectedMovie = movies.find((m) => m.id === schedule.movie.id);
      if (selectedMovie?.versions) {
        setVersions(selectedMovie.versions);
      }
    }
  }, [schedule, movies]);

  // Handle movie selection and recalculate end time (optimized - no API call)
  const handleMovieChange = (movieId: number) => {
    if (movieId > 0) {
      // Use versions from existing movie data instead of API call
      const selectedMovie = movies.find((m) => m.id === movieId);
      const newVersions = selectedMovie?.versions || [];
      setVersions(newVersions);

      // Preserve existing version if it's still valid for the new movie, otherwise reset
      const currentVersionStillValid = newVersions.some(
        (v) => v.id === formData.id_Version
      );
      const newVersionId = currentVersionStillValid ? formData.id_Version : 0;

      setFormData((prev) => ({
        ...prev,
        movie_id: movieId,
        id_Version: newVersionId,
      }));

      // Recalculate end time if start time is already set
      if (formData.start_movie_time && selectedMovie?.duration) {
        // Parse datetime-local string correctly (treat as local time)
        const [datePart, timePart] = formData.start_movie_time.split("T");
        const [year, month, day] = datePart.split("-").map(Number);
        const [hour, minute] = timePart.split(":").map(Number);
        const start = new Date(year, month - 1, day, hour, minute);

        // Add movie duration + 20 minutes cleanup time
        const totalMinutes = selectedMovie.duration + 20;
        const end = new Date(start.getTime() + totalMinutes * 60000);

        // Format back to datetime-local format
        const endTimeString =
          end.getFullYear() +
          "-" +
          String(end.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(end.getDate()).padStart(2, "0") +
          "T" +
          String(end.getHours()).padStart(2, "0") +
          ":" +
          String(end.getMinutes()).padStart(2, "0");

        setFormData((prev) => ({
          ...prev,
          end_movie_time: endTimeString,
        }));
      }
    } else {
      setVersions([]);
      setFormData((prev) => ({ ...prev, movie_id: movieId, id_Version: 0 }));
    }
  };

  // Auto-calculate end time based on movie duration + 20 minutes cleanup time
  const handleStartTimeChange = (startTime: string) => {
    setFormData((prev) => ({ ...prev, start_movie_time: startTime }));

    if (startTime && formData.movie_id > 0) {
      const selectedMovie = movies.find((m) => m.id === formData.movie_id);
      if (selectedMovie?.duration) {
        // Parse datetime-local string correctly (treat as local time)
        const [datePart, timePart] = startTime.split("T");
        const [year, month, day] = datePart.split("-").map(Number);
        const [hour, minute] = timePart.split(":").map(Number);
        const start = new Date(year, month - 1, day, hour, minute);

        // Add movie duration + 20 minutes cleanup time
        const totalMinutes = selectedMovie.duration + 20;
        const end = new Date(start.getTime() + totalMinutes * 60000);

        // Format back to datetime-local format
        const endTimeString =
          end.getFullYear() +
          "-" +
          String(end.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(end.getDate()).padStart(2, "0") +
          "T" +
          String(end.getHours()).padStart(2, "0") +
          ":" +
          String(end.getMinutes()).padStart(2, "0");

        setFormData((prev) => ({
          ...prev,
          end_movie_time: endTimeString,
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (moviesWithVersions.length === 0) {
      newErrors.movie_id =
        "No movies with versions available. Please add versions to movies first.";
    } else if (!formData.movie_id) {
      newErrors.movie_id = "Please select a movie";
    }

    if (!formData.cinema_room_id) {
      newErrors.cinema_room_id = "Please select a cinema room";
    }

    if (!formData.id_Version) {
      const selectedMovie = getSelectedMovie();
      if (
        selectedMovie &&
        (!selectedMovie.versions || selectedMovie.versions.length === 0)
      ) {
        newErrors.id_Version =
          "Selected movie has no versions. Please add versions to this movie first.";
      } else {
        newErrors.id_Version = "Please select a version";
      }
    }

    if (!formData.start_movie_time) {
      newErrors.start_movie_time = "Start time is required";
    } else {
      // Validate that start time is not in the past
      const now = new Date();
      const startTime = new Date(formData.start_movie_time);

      if (startTime < now) {
        newErrors.start_movie_time =
          "Start time cannot be in the past. Please select a current or future time.";
      }
    }

    if (formData.end_movie_time) {
      // Validate that end time is not in the past
      const now = new Date();
      const endTime = new Date(formData.end_movie_time);

      if (endTime < now) {
        newErrors.end_movie_time =
          "End time cannot be in the past. Please select a current or future time.";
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

    try {
      setSubmitLoading(true);

      // Prepare different data structures for create vs update
      if (schedule) {
        // Update operation - exclude id_Version as backend doesn't accept it
        const updateData: UpdateScheduleDto = {
          movie_id: Number(formData.movie_id),
          cinema_room_id: Number(formData.cinema_room_id),
          start_movie_time: formData.start_movie_time.replace('T', ' '),
          end_movie_time: formData.end_movie_time.replace('T', ' '),
        };
        await onSubmit(updateData);
      } else {
        // Create operation - include id_Version
        const createData: CreateScheduleDto = {
          movie_id: Number(formData.movie_id),
          cinema_room_id: Number(formData.cinema_room_id),
          id_Version: Number(formData.id_Version),
          start_movie_time: formData.start_movie_time.replace('T', ' '),
          end_movie_time: formData.end_movie_time.replace('T', ' '),
        };
        await onSubmit(createData);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const getSelectedMovie = () => movies.find((m) => m.id === formData.movie_id);
  const getSelectedRoom = () =>
    cinemaRooms.find((r) => r.id === formData.cinema_room_id);

  // Filter movies that have at least one version
  const moviesWithVersions = movies.filter(
    (movie) => movie.versions && movie.versions.length > 0
  );

  // Check if all required fields are filled
  const isFormValid =
    moviesWithVersions.length > 0 &&
    formData.movie_id > 0 &&
    formData.cinema_room_id > 0 &&
    formData.id_Version > 0 &&
    versions.some((v) => v.id === formData.id_Version) && // Ensure selected version exists
    formData.start_movie_time.trim() !== "" &&
    formData.end_movie_time.trim() !== "";

  // Get current time in datetime-local format for min attribute
  const getCurrentMinDateTime = () => {
    const now = new Date();
    // Adjust to local timezone
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[95vh] overflow-hidden bg-gray-800 border-gray-700">
        {/* Header */}
        <CardHeader className="bg-gradient-to-r from-red-600/20 to-rose-600/20 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-600/20 rounded-lg">
                <Calendar className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <CardTitle className="text-2xl text-white">
                  {schedule ? "Edit Schedule" : "Create New Schedule"}
                </CardTitle>
                <p className="text-gray-400 mt-1">
                  {schedule
                    ? "Update schedule information"
                    : "Add a new movie schedule"}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onCancel}
              className="text-gray-400 hover:text-white h-8 w-8 p-0"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>

        {/* Form Content */}
        <div className="max-h-[calc(95vh-200px)] overflow-y-auto">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Movie Selection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Film className="h-4 w-4 text-red-400" />
                  <Label className="text-white font-medium">Movie *</Label>
                </div>
                <select
                  value={formData.movie_id}
                  onChange={(e) => handleMovieChange(Number(e.target.value))}
                  disabled={moviesWithVersions.length === 0}
                  className={`w-full rounded-lg border bg-gray-700/50 px-3 py-3 text-white placeholder-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    errors.movie_id ? "border-red-500" : "border-gray-600"
                  }`}
                >
                  <option value={0}>
                    {moviesWithVersions.length === 0
                      ? "No movies with versions available"
                      : "Select a movie"}
                  </option>
                  {moviesWithVersions.map((movie) => (
                    <option key={movie.id} value={movie.id}>
                      {movie.name} ({movie.duration} min) -{" "}
                      {movie.versions?.length || 0} version(s)
                    </option>
                  ))}
                </select>
                {errors.movie_id && (
                  <p className="text-red-400 text-sm">{errors.movie_id}</p>
                )}
                {moviesWithVersions.length === 0 && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-red-300 text-sm">
                      <strong>⚠️ No movies available:</strong> All movies must
                      have at least one version before schedules can be created.
                      Please add versions to your movies first in the Movie
                      Management section.
                    </p>
                  </div>
                )}
                {getSelectedMovie() && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-red-300 text-sm">
                      <strong>Movie Duration:</strong>{" "}
                      {getSelectedMovie()?.duration} minutes |
                      <strong> Total Runtime:</strong>{" "}
                      {(getSelectedMovie()?.duration || 0) + 20} minutes
                      (includes 20min cleanup){" "}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cinema Room Selection */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-rose-400" />
                    <Label className="text-white font-medium">
                      Cinema Room *
                    </Label>
                  </div>
                  <select
                    value={formData.cinema_room_id}
                    onChange={(e) =>
                      handleInputChange(
                        "cinema_room_id",
                        Number(e.target.value)
                      )
                    }
                    className={`w-full rounded-lg border bg-gray-700/50 px-3 py-3 text-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all ${
                      errors.cinema_room_id
                        ? "border-red-500"
                        : "border-gray-600"
                    }`}
                  >
                    <option value={0}>Select a room</option>
                    {cinemaRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.cinema_room_name}
                      </option>
                    ))}
                  </select>
                  {errors.cinema_room_id && (
                    <p className="text-red-400 text-sm">
                      {errors.cinema_room_id}
                    </p>
                  )}
                </div>

                {/* Version Selection */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Monitor className="h-4 w-4 text-green-400" />
                    <Label className="text-white font-medium">Version *</Label>
                  </div>
                  <select
                    value={formData.id_Version}
                    onChange={(e) =>
                      handleInputChange("id_Version", Number(e.target.value))
                    }
                    disabled={!formData.movie_id || versions.length === 0}
                    className={`w-full rounded-lg border bg-gray-700/50 px-3 py-3 text-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.id_Version ? "border-red-500" : "border-gray-600"
                    }`}
                  >
                    <option value={0}>
                      {!formData.movie_id
                        ? "Select a movie first"
                        : versions.length === 0
                        ? "No versions available"
                        : "Select a version"}
                    </option>
                    {versions.map((version) => (
                      <option key={version.id} value={version.id}>
                        {version.name}
                      </option>
                    ))}
                  </select>
                  {errors.id_Version && (
                    <p className="text-red-400 text-sm">{errors.id_Version}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start Time */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-400" />
                    <Label className="text-white font-medium">
                      Start Time *
                    </Label>
                  </div>
                  <Input
                    type="datetime-local"
                    value={formData.start_movie_time}
                    min={getCurrentMinDateTime()}
                    onChange={(e) => handleStartTimeChange(e.target.value)}
                    className={`bg-gray-700/50 border-gray-600 text-white focus:border-red-500 focus:ring-2 focus:ring-red-500/20 ${
                      errors.start_movie_time ? "border-red-500" : ""
                    }`}
                  />
                  {errors.start_movie_time && (
                    <p className="text-red-400 text-sm">
                      {errors.start_movie_time}
                    </p>
                  )}
                </div>

                {/* End Time */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-400" />
                    <Label className="text-white font-medium">End Time</Label>
                  </div>
                  <Input
                    type="datetime-local"
                    value={formData.end_movie_time}
                    readOnly
                    className="bg-gray-600/50 border-gray-500 text-gray-300 cursor-not-allowed"
                  />
                  <p className="text-gray-400 text-xs">Auto-calculated</p>
                </div>
              </div>

              {/* Summary Card */}
              {formData.movie_id > 0 && formData.cinema_room_id > 0 && (
                <div className="p-4 bg-gradient-to-r from-green-500/10 to-red-500/10 border border-green-500/30 rounded-lg">
                  <h4 className="text-white font-medium mb-2">
                    Schedule Summary
                  </h4>
                  <div className="space-y-1 text-sm text-gray-300">
                    <p>
                      <strong>Movie:</strong> {getSelectedMovie()?.name}
                    </p>
                    <p>
                      <strong>Room:</strong>{" "}
                      {getSelectedRoom()?.cinema_room_name}
                    </p>
                    {formData.start_movie_time && (
                      <p>
                        <strong>Date:</strong>{" "}
                        {new Date(
                          formData.start_movie_time
                        ).toLocaleDateString()}
                      </p>
                    )}
                    {formData.start_movie_time && formData.end_movie_time && (
                      <p>
                        <strong>Time:</strong>{" "}
                        {new Date(formData.start_movie_time).toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" }
                        )}{" "}
                        -{" "}
                        {new Date(formData.end_movie_time).toLocaleTimeString(
                          [],
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </form>
          </CardContent>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-700 p-6 bg-gray-800/50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-400">
              <p>
                <span className="text-red-400">*</span> Required fields
              </p>
              {!isFormValid && !submitLoading && (
                <p className="text-orange-400 mt-1">
                  Please fill all required fields to continue
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={submitLoading}
                className="border-gray-600 text-gray-300 hover:bg-gray-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={submitLoading || !isFormValid}
                className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {schedule ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {schedule ? "Update Schedule" : "Create Schedule"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
