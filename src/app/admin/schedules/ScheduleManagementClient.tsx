"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import {
  Plus,
  Search,
  Calendar,
  Clock,
  MapPin,
  Film,
  Edit,
  Trash2,
  Eye,
  Filter,
  ChevronDown,
  Monitor,
  Lock,
} from "lucide-react";
import { useAdminSchedules } from "@/hooks/features/use-admin-schedules";
import { Schedule } from "@/api/types";
import ScheduleForm from "@/components/admin/schedules/ScheduleForm";
import ScheduleDetails from "@/components/admin/schedules/ScheduleDetails";
import { formatDate, formatTime } from "@/lib/utils";
import { movieServerApi } from "@/api/modules/movies-server";
import { cinemaRoomsApi } from "@/api/modules/cinema-rooms";
import { Movie } from "@/api/modules/movies";
import { CinemaRoom } from "@/api/modules/cinema-rooms";
import { CinemaRoom as CinemaRoomType } from "@/api/types";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function ScheduleManagementClient() {
  const {
    schedules,
    loading,
    error,
    createSchedule,
    updateSchedule,
    softDeleteSchedule,
  } = useAdminSchedules();

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [viewingSchedule, setViewingSchedule] = useState<Schedule | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [cinemaRooms, setCinemaRooms] = useState<CinemaRoom[]>([]);
  const [filterMovie, setFilterMovie] = useState<string>("all");
  const [filterRoom, setFilterRoom] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  // Load movies and cinema rooms for filters
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesData, roomsData] = await Promise.all([
          movieServerApi.getAllMovies(),
          cinemaRoomsApi.getAll(),
        ]);
        setMovies(moviesData || []);
        setCinemaRooms(roomsData || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  // Get schedule status
  const getScheduleStatus = (schedule: Schedule) => {
    const now = new Date();
    const startTime = new Date(schedule.start_movie_time);
    const endTime = new Date(schedule.end_movie_time);

    if (now < startTime) {
      return "upcoming";
    } else if (now >= startTime && now <= endTime) {
      return "nowplaying";
    } else {
      return "completed";
    }
  };

  // Filter schedules based on search and filters
  const filteredSchedules = schedules.filter((schedule) => {
    const matchesSearch = schedule.movie.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesMovie =
      filterMovie === "all" || schedule.movie.id.toString() === filterMovie;
    const matchesRoom =
      filterRoom === "all" || schedule.cinema_room_id.toString() === filterRoom;
    const matchesDate =
      !filterDate || formatDate(schedule.start_movie_time).includes(filterDate);
    const matchesStatus =
      filterStatus === "all" || getScheduleStatus(schedule) === filterStatus;

    return (
      matchesSearch &&
      matchesMovie &&
      matchesRoom &&
      matchesDate &&
      matchesStatus
    );
  });

  const handleCreate = () => {
    setEditingSchedule(null);
    setShowForm(true);
  };

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setShowForm(true);
  };

  const handleView = (schedule: Schedule) => {
    setViewingSchedule(schedule);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this schedule?")) {
      await softDeleteSchedule(id);
    }
  };

  const handleFormSubmit = async (data: any) => {
    // Extra validation: prevent updating completed schedules
    if (editingSchedule && getScheduleStatus(editingSchedule) === "completed") {
      alert(
        "Cannot update completed schedules. This movie schedule has already finished."
      );
      setShowForm(false);
      setEditingSchedule(null);
      return;
    }

    const success = editingSchedule
      ? await updateSchedule(editingSchedule.id, data)
      : await createSchedule(data);

    if (success) {
      setShowForm(false);
      setEditingSchedule(null);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingSchedule(null);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilterMovie("all");
    setFilterRoom("all");
    setFilterDate("");
    setFilterStatus("all");
  };

  const getRoomName = (roomId: number) => {
    const room = cinemaRooms.find((r) => r.id === roomId);
    return room ? `${room.cinema_room_name}` : `Room ${roomId}`;
  };

  const getStatusBadge = (schedule: Schedule) => {
    const now = new Date();
    const startTime = new Date(schedule.start_movie_time);
    const endTime = new Date(schedule.end_movie_time);

    if (now < startTime) {
      return (
        <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/30">
          Upcoming
        </Badge>
      );
    } else if (now >= startTime && now <= endTime) {
      return (
        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
          Now Playing
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-500/20 text-gray-300 border-gray-500/30">
          Completed
        </Badge>
      );
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
          <div className="relative p-8 md:p-12">
            <div className="flex items-center justify-between">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2">
                  Schedule Management
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400">
                  Manage movie schedules and showtimes
                </p>
              </div>
            </div>
          </div>
        </div>
        <Button
          onClick={handleCreate}
          className="!bg-gradient-to-r !from-red-600 !to-rose-600 hover:!from-red-700 hover:!to-rose-700 !text-white shadow-lg border-0"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Schedule
        </Button>
        {/* Error Display */}
        {error && (
          <Card className="border-red-500/30 bg-red-500/10">
            <CardContent className="pt-6">
              <p className="text-red-400">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Status Filter Tabs */}
        <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg backdrop-blur overflow-hidden">
          <div className="flex flex-wrap">
            <button
              onClick={() => setFilterStatus("nowplaying")}
              className={`flex items-center gap-3 px-6 py-4 text-left transition-all border-r border-gray-700/50 ${
                filterStatus === "nowplaying"
                  ? "bg-red-600/20 text-red-300 border-b-2 border-red-500"
                  : "text-gray-400 hover:bg-gray-700/30 hover:text-gray-300"
              }`}
            >
              <Film className="h-5 w-5" />
              <div>
                <div className="font-medium">Now Playing</div>
                <div className="text-sm opacity-70">Currently running</div>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  filterStatus === "nowplaying"
                    ? "bg-red-500/30 text-red-200"
                    : "bg-gray-600/50 text-gray-400"
                }`}
              >
                {
                  schedules.filter((s) => getScheduleStatus(s) === "nowplaying")
                    .length
                }
              </span>
            </button>

            <button
              onClick={() => setFilterStatus("upcoming")}
              className={`flex items-center gap-3 px-6 py-4 text-left transition-all border-r border-gray-700/50 ${
                filterStatus === "upcoming"
                  ? "bg-rose-600/20 text-rose-300 border-b-2 border-rose-500"
                  : "text-gray-400 hover:bg-gray-700/30 hover:text-gray-300"
              }`}
            >
              <Clock className="h-5 w-5" />
              <div>
                <div className="font-medium">Upcoming</div>
                <div className="text-sm opacity-70">Future schedules</div>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  filterStatus === "upcoming"
                    ? "bg-rose-500/30 text-rose-200"
                    : "bg-gray-600/50 text-gray-400"
                }`}
              >
                {
                  schedules.filter((s) => getScheduleStatus(s) === "upcoming")
                    .length
                }
              </span>
            </button>

            <button
              onClick={() => setFilterStatus("completed")}
              className={`flex items-center gap-3 px-6 py-4 text-left transition-all border-r border-gray-700/50 ${
                filterStatus === "completed"
                  ? "bg-rose-600/20 text-rose-300 border-b-2 border-rose-500"
                  : "text-gray-400 hover:bg-gray-700/30 hover:text-gray-300"
              }`}
            >
              <MapPin className="h-5 w-5" />
              <div>
                <div className="font-medium">Completed</div>
                <div className="text-sm opacity-70">Finished schedules</div>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  filterStatus === "completed"
                    ? "bg-rose-500/30 text-rose-200"
                    : "bg-gray-600/50 text-gray-400"
                }`}
              >
                {
                  schedules.filter((s) => getScheduleStatus(s) === "completed")
                    .length
                }
              </span>
            </button>

            <button
              onClick={() => setFilterStatus("all")}
              className={`flex items-center gap-3 px-6 py-4 text-left transition-all ${
                filterStatus === "all"
                  ? ""
                  : "text-gray-400 hover:bg-gray-700/30 hover:text-gray-300"
              }`}
              style={
                filterStatus === "all"
                  ? {
                      backgroundColor: "rgba(220, 38, 38, 0.2)",
                      color: "rgb(252 165 165)",
                      borderBottom: "2px solid rgb(239 68 68)",
                    }
                  : {}
              }
            >
              <Calendar className="h-5 w-5" />
              <div>
                <div className="font-medium">All Schedules</div>
                <div className="text-sm opacity-70">Manage all schedules</div>
              </div>
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  filterStatus === "all" ? "" : "bg-gray-600/50 text-gray-400"
                }`}
                style={
                  filterStatus === "all"
                    ? {
                        backgroundColor: "rgba(239, 68, 68, 0.3)",
                        color: "rgb(254 202 202)",
                      }
                    : {}
                }
              >
                {schedules.length}
              </span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="bg-gray-800/50 border-gray-700/50 backdrop-blur">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center gap-2">
                <Search
                  className="h-5 w-5"
                  style={{ color: "rgb(248 113 113)" }}
                />
                Search & Filter
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="text-gray-300 hover:text-red-300 hover:bg-red-500/10"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                <ChevronDown
                  className={`h-4 w-4 ml-2 transition-transform ${
                    showFilters ? "rotate-180" : ""
                  }`}
                />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Main Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by movie name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400"
              />
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-700/20 rounded-lg border border-gray-600/30">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Movie
                  </label>
                  <select
                    value={filterMovie}
                    onChange={(e) => setFilterMovie(e.target.value)}
                    className="w-full rounded-md border border-gray-600/50 bg-gray-700/50 px-3 py-2 text-white"
                  >
                    <option value="all">All Movies</option>
                    {movies.map((movie) => (
                      <option key={movie.id} value={movie.id.toString()}>
                        {movie.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cinema Room
                  </label>
                  <select
                    value={filterRoom}
                    onChange={(e) => setFilterRoom(e.target.value)}
                    className="w-full rounded-md border border-gray-600/50 bg-gray-700/50 px-3 py-2 text-white"
                  >
                    <option value="all">All Rooms</option>
                    {cinemaRooms.map((room) => (
                      <option key={room.id} value={room.id.toString()}>
                        {room.cinema_room_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Date
                  </label>
                  <Input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="bg-gray-700/50 border-gray-600/50 text-white"
                  />
                </div>
                <div className="md:col-span-3 flex justify-end">
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="text-gray-300 border-gray-600 hover:text-red-300 hover:border-red-500/50"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Schedules Grid */}
        <Card className="bg-gray-800/50 border-gray-700/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Calendar
                  className="h-5 w-5"
                  style={{ color: "rgb(248 113 113)" }}
                />
                Schedules ({filteredSchedules.length})
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : filteredSchedules.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                {searchTerm ||
                filterMovie !== "all" ||
                filterRoom !== "all" ||
                filterDate
                  ? "No schedules found matching your criteria."
                  : "No schedules available. Create your first schedule!"}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredSchedules.map((schedule) => (
                  <Card
                    key={schedule.id}
                    className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 border-gray-600/50 hover:border-red-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/10"
                  >
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {/* Movie Title & Status */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <Film className="h-4 w-4 text-red-400 flex-shrink-0" />
                            <h3 className="font-semibold text-white truncate">
                              {schedule.movie.name}
                            </h3>
                            {getScheduleStatus(schedule) === "completed" && (
                              <span title="Schedule is completed and cannot be edited">
                                <Lock className="h-3 w-3 text-gray-500 flex-shrink-0" />
                              </span>
                            )}
                          </div>
                          {getStatusBadge(schedule)}
                        </div>

                        {/* Schedule Details */}
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-gray-300">
                            <Calendar className="h-3 w-3 text-green-400" />
                            <span className="text-sm">
                              {formatDate(schedule.start_movie_time)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-300">
                            <Clock className="h-3 w-3 text-yellow-400" />
                            <span className="text-sm">
                              {formatTime(schedule.start_movie_time)} -{" "}
                              {formatTime(schedule.end_movie_time)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-300">
                            <MapPin className="h-3 w-3 text-rose-400" />
                            <span className="text-sm">
                              {getRoomName(schedule.cinema_room_id)}
                            </span>
                          </div>
                        </div>

                        {/* Version Badge */}
                        {schedule.version && (
                          <div className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-rose-500/20 to-indigo-500/20 border border-rose-500/30 rounded-lg backdrop-blur-sm">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 bg-rose-400 rounded-full shadow-lg shadow-rose-400/50"></div>
                              <Monitor className="h-3.5 w-3.5 text-rose-300" />
                            </div>
                            <span className="text-sm font-medium text-rose-200 tracking-wide">
                              {schedule.version.name}
                            </span>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleView(schedule)}
                            className="flex-1 text-gray-300 border-gray-600 hover:bg-gray-700"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          {getScheduleStatus(schedule) !== "completed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(schedule)}
                              className="flex-1 text-red-300 border-red-600 hover:bg-red-600/20"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(schedule.id)}
                            className="flex-1 text-red-300 border-red-600 hover:bg-red-600/20"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Form Modal */}
        {showForm && (
          <ScheduleForm
            schedule={editingSchedule}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
            loading={loading}
            movies={movies}
            cinemaRooms={cinemaRooms}
          />
        )}

        {/* Details Modal */}
        {viewingSchedule && (
          <ScheduleDetails
            schedule={viewingSchedule}
            onClose={() => setViewingSchedule(null)}
          />
        )}
      </div>
    </div>
  );
}
