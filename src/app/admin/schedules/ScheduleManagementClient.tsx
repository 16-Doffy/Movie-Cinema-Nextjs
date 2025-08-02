"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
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
  Monitor,
  Lock,
  Grid3X3,
  List,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { useAdminSchedules } from "@/hooks/features/use-admin-schedules";
import { Schedule } from "@/api/types";
import { ScheduleFilters } from "@/api/modules/schedules";
import ScheduleForm from "@/components/admin/schedules/ScheduleForm";
import ScheduleDetails from "@/components/admin/schedules/ScheduleDetails";
import { formatDate, formatTime } from "@/lib/utils";
import { movieServerApi } from "@/api/modules/movies-server";
import { cinemaRoomsApi } from "@/api/modules/cinema-rooms";
import { Movie } from "@/api/modules/movies";
import { CinemaRoom } from "@/api/types";
import toast from "react-hot-toast";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function ScheduleManagementClient() {
  // Server-side filter states
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMovie, setFilterMovie] = useState<string>("all");
  const [filterRoom, setFilterRoom] = useState<string>("all");
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("schedule.id");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
  const [showDeleted, setShowDeleted] = useState<boolean>(false);

  // UI states
  const [showForm, setShowForm] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [viewingSchedule, setViewingSchedule] = useState<Schedule | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [cinemaRooms, setCinemaRooms] = useState<CinemaRoom[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Confirmation modal states
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void | Promise<void>;
    variant: "danger" | "warning" | "info" | "success";
    confirmText: string;
    icon: "delete" | "restore" | "warning" | "info" | "success" | "error";
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
    variant: "warning",
    confirmText: "Confirm",
    icon: "warning",
  });

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Build filters for API
  const filters: ScheduleFilters = useMemo(() => {
    const baseFilters: ScheduleFilters = {
      page,
      take: itemsPerPage,
      sortBy,
      sortOrder,
      is_deleted: showDeleted,
    };

    // Priority: Specific movie filter takes precedence over search term
    if (filterMovie !== "all") {
      // Filter by specific movie (when user selects a movie from dropdown)
      const selectedMovie = movies.find((m) => m.id.toString() === filterMovie);
      if (selectedMovie) {
        baseFilters.movieName = selectedMovie.name;
      }
    } else if (debouncedSearchTerm) {
      // Search term for movie name (only when no specific movie is selected)
      baseFilters.movieName = debouncedSearchTerm;
    }

    // Filter by cinema room
    if (filterRoom !== "all") {
      baseFilters.cinemaRoomName = cinemaRooms.find(
        (r) => r.id.toString() === filterRoom
      )?.cinema_room_name;
    }

    // Filter by date
    if (filterDate) {
      baseFilters.scheduleStartTime = filterDate;
    }

    return baseFilters;
  }, [
    page,
    itemsPerPage,
    debouncedSearchTerm,
    filterMovie,
    filterRoom,
    filterDate,
    sortBy,
    sortOrder,
    showDeleted,
    movies,
    cinemaRooms,
  ]);

  // Use the hook with server-side filters
  const {
    schedules,
    pagination,
    loading,
    createSchedule,
    updateSchedule,
    softDeleteSchedule,
    restoreSchedule,
    searchSchedules,
  } = useAdminSchedules(filters);

  const getScheduleStatus = useCallback((schedule: Schedule) => {
    const now = new Date();
    const startTime = new Date(schedule.start_movie_time);
    const endTime = new Date(schedule.end_movie_time);
    if (now < startTime) return "upcoming";
    if (now >= startTime && now <= endTime) return "nowplaying";
    return "completed";
  }, []);

  // Client-side filtering for status (since backend doesn't have this filter)
  const filteredSchedules = useMemo(() => {
    // Ensure schedules is always an array
    const schedulesArray = Array.isArray(schedules) ? schedules : [];
    if (filterStatus === "all") return schedulesArray;
    return schedulesArray.filter(
      (schedule) => getScheduleStatus(schedule) === filterStatus
    );
  }, [schedules, filterStatus, getScheduleStatus]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const handleItemsPerPageChange = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setPage(1);
  }, []);

  const handleCreate = useCallback(() => {
    setEditingSchedule(null);
    setShowForm(true);
  }, []);

  const handleEdit = useCallback((schedule: Schedule) => {
    setEditingSchedule(schedule);
    setShowForm(true);
  }, []);

  const handleView = useCallback((schedule: Schedule) => {
    setViewingSchedule(schedule);
  }, []);

  const handleDelete = useCallback(
    async (id: number) => {
      const schedule = filteredSchedules.find((s) => s.id === id);
      const movieName = schedule?.movie?.name || "this schedule";

      setConfirmationModal({
        isOpen: true,
        title: "Delete Schedule",
        message: `Are you sure you want to delete the schedule for "${movieName}"? This action will move the schedule to the trash and it can be restored later.`,
        confirmText: "Delete Schedule",
        variant: "danger",
        icon: "delete",
        onConfirm: async () => {
          await softDeleteSchedule(id);
          setConfirmationModal((prev) => ({ ...prev, isOpen: false }));
        },
      });
    },
    [softDeleteSchedule, filteredSchedules]
  );

  const handleRestore = useCallback(
    async (id: number) => {
      const schedule = filteredSchedules.find((s) => s.id === id);
      const movieName = schedule?.movie?.name || "this schedule";

      setConfirmationModal({
        isOpen: true,
        title: "Restore Schedule",
        message: `Are you sure you want to restore the schedule for "${movieName}"? This will make the schedule active again and available for booking.`,
        confirmText: "Restore Schedule",
        variant: "success",
        icon: "restore",
        onConfirm: async () => {
          await restoreSchedule(id);
          setConfirmationModal((prev) => ({ ...prev, isOpen: false }));
        },
      });
    },
    [restoreSchedule, filteredSchedules]
  );

  const handleFormSubmit = useCallback(
    async (data: any) => {
      if (
        editingSchedule &&
        getScheduleStatus(editingSchedule) === "completed"
      ) {
        toast.error(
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
    },
    [editingSchedule, getScheduleStatus, updateSchedule, createSchedule]
  );

  const handleFormCancel = useCallback(() => {
    setShowForm(false);
    setEditingSchedule(null);
  }, []);

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setFilterMovie("all");
    setFilterRoom("all");
    setFilterDate("");
    setFilterStatus("all");
    setShowDeleted(false);
    setPage(1);
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchTerm, filterMovie, filterRoom, filterDate, showDeleted]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [moviesData, roomsData] = await Promise.all([
          movieServerApi.getAllMovies(),
          cinemaRoomsApi.getAllUser(),
        ]);
        setMovies(Array.isArray(moviesData) ? moviesData : []);
        setCinemaRooms(
          (Array.isArray(roomsData) ? roomsData : []) as CinemaRoom[]
        );
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const getStatusBadge = (schedule: Schedule) => {
    const status = getScheduleStatus(schedule);
    const statusConfig = {
      upcoming: {
        className:
          "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25",
        icon: Clock,
      },
      nowplaying: {
        className:
          "bg-gradient-to-r from-emerald-600 to-green-600 text-white border-emerald-500 hover:from-emerald-700 hover:to-green-700 shadow-lg shadow-emerald-500/25",
        icon: Film,
      },
      completed: {
        className:
          "bg-gradient-to-r from-slate-600 to-gray-600 text-white border-slate-500 hover:from-slate-700 hover:to-gray-700 shadow-lg shadow-slate-500/25",
        icon: Lock,
      },
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <Badge className={`${config.className} transition-all duration-300`}>
        <Icon className="h-3 w-3 mr-1" />
        {status === "nowplaying"
          ? "Now Playing"
          : status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getStatusCounts = () => {
    const schedulesArray = Array.isArray(schedules) ? schedules : [];
    return {
      upcoming: schedulesArray.filter(
        (s) => getScheduleStatus(s) === "upcoming"
      ).length,
      nowplaying: schedulesArray.filter(
        (s) => getScheduleStatus(s) === "nowplaying"
      ).length,
      completed: schedulesArray.filter(
        (s) => getScheduleStatus(s) === "completed"
      ).length,
    };
  };

  const statusCounts = getStatusCounts();

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Enhanced Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
        {/* Additional ambient particles */}
        <div className="absolute top-1/4 right-1/4 w-32 h-32 bg-emerald-500/3 rounded-full blur-2xl animate-pulse animation-delay-1000" />
        <div className="absolute bottom-1/4 left-1/4 w-48 h-48 bg-blue-500/3 rounded-full blur-2xl animate-pulse animation-delay-3000" />
        {/* Floating geometric elements */}
        <div className="absolute top-10 right-1/3 w-6 h-6 bg-primary/10 rounded rotate-45 animate-float animation-delay-2000" />
        <div className="absolute bottom-1/3 left-10 w-4 h-4 bg-rose-500/10 rounded-full animate-float animation-delay-4000" />
        <div className="absolute top-2/3 right-20 w-8 h-8 bg-violet-500/10 rotate-12 animate-float animation-delay-1000" />
      </div>

      {/* Floating Action Button for Quick Create */}
      <div className="fixed right-8 top-1/2 z-[9999]">
        <div className="relative group">
          <Button
            onClick={handleCreate}
            type="button"
            className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 border-2 border-white/20 backdrop-blur-xl transition-all duration-300 hover:scale-110 relative z-10 cursor-pointer focus:outline-none focus:ring-4 focus:ring-indigo-500/50 focus:ring-offset-2 focus:ring-offset-background"
            style={{ pointerEvents: "auto" }}
            aria-label="Create new schedule"
            title="Create new schedule"
          >
            <Plus
              className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 pointer-events-none"
              aria-hidden="true"
            />
          </Button>
          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20">
            <div className="bg-background/90 backdrop-blur-xl border border-border/50 text-foreground text-sm px-3 py-2 rounded-lg shadow-xl whitespace-nowrap">
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-background/90"></div>
            </div>
          </div>
          {/* Pulse effect - behind button */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 opacity-20 animate-ping -z-10"></div>
        </div>
      </div>

      <div className="container mx-auto p-6 space-y-8 relative z-10">
        {/* Enhanced Header with Parallax Effect */}
        <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
          {/* Subtle moving grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
              backgroundSize: "20px 20px",
              animation: "grid-move 20s linear infinite",
            }}
          />
          <div className="relative p-8 md:p-12 group">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                  Schedule Management
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                  Orchestrate movie schedules, showtimes, and cinema room
                  assignments with precision and cinematic elegance
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* Enhanced Status Filter Tabs */}
        <Card className="glass-effect-strong shadow-2xl shadow-primary/5 backdrop-blur-xl overflow-hidden animate-fade-in animation-delay-400">
          <div className="bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
            <div className="flex flex-wrap">
              <button
                onClick={() => setFilterStatus("nowplaying")}
                className={`flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 border-r border-border/20 flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                  filterStatus === "nowplaying"
                    ? "bg-gradient-to-r from-emerald-600/15 via-emerald-500/10 to-transparent text-emerald-300 glass-effect-strong"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                }`}
                aria-label="Filter by now playing schedules"
                aria-pressed={filterStatus === "nowplaying"}
              >
                <div
                  className={`p-2 rounded-lg ${
                    filterStatus === "nowplaying"
                      ? "bg-emerald-500/20"
                      : "bg-accent/50"
                  }`}
                >
                  <Film
                    className={`h-5 w-5 ${
                      filterStatus === "nowplaying"
                        ? "text-emerald-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Now Playing</span>
                    <Badge
                      className={`text-xs font-medium border ${
                        filterStatus === "nowplaying"
                          ? "bg-emerald-500/20 text-emerald-100 border-emerald-400/30"
                          : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                      }`}
                      aria-label={`${statusCounts.nowplaying} now playing schedules`}
                    >
                      {statusCounts.nowplaying}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Currently running
                  </p>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus("upcoming")}
                className={`flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 border-r border-border/20 flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                  filterStatus === "upcoming"
                    ? "bg-gradient-to-r from-blue-600/15 via-blue-500/10 to-transparent text-blue-300 glass-effect-strong"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                }`}
                aria-label="Filter by upcoming schedules"
                aria-pressed={filterStatus === "upcoming"}
              >
                <div
                  className={`p-2 rounded-lg ${
                    filterStatus === "upcoming"
                      ? "bg-blue-500/20"
                      : "bg-accent/50"
                  }`}
                >
                  <Clock
                    className={`h-5 w-5 ${
                      filterStatus === "upcoming"
                        ? "text-blue-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Upcoming</span>
                    <Badge
                      className={`text-xs font-medium border ${
                        filterStatus === "upcoming"
                          ? "bg-blue-500/20 text-blue-100 border-blue-400/30"
                          : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                      }`}
                      aria-label={`${statusCounts.upcoming} upcoming schedules`}
                    >
                      {statusCounts.upcoming}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Future schedules
                  </p>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus("completed")}
                className={`flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 border-r border-border/20 flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                  filterStatus === "completed"
                    ? "bg-gradient-to-r from-purple-600/15 via-purple-500/10 to-transparent text-purple-300 glass-effect-strong"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                }`}
                aria-label="Filter by completed schedules"
                aria-pressed={filterStatus === "completed"}
              >
                <div
                  className={`p-2 rounded-lg ${
                    filterStatus === "completed"
                      ? "bg-purple-500/20"
                      : "bg-accent/50"
                  }`}
                >
                  <Lock
                    className={`h-5 w-5 ${
                      filterStatus === "completed"
                        ? "text-purple-400"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">Completed</span>
                    <Badge
                      className={`text-xs font-medium border ${
                        filterStatus === "completed"
                          ? "bg-purple-500/20 text-purple-100 border-purple-400/30"
                          : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                      }`}
                      aria-label={`${statusCounts.completed} completed schedules`}
                    >
                      {statusCounts.completed}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Finished schedules
                  </p>
                </div>
              </button>

              <button
                onClick={() => setFilterStatus("all")}
                className={`flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                  filterStatus === "all"
                    ? "bg-gradient-to-r from-primary/15 via-primary/10 to-transparent text-foreground glass-effect-strong"
                    : "text-muted-foreground hover:bg-primary/5 hover:text-foreground"
                }`}
                aria-label="Show all schedules"
                aria-pressed={filterStatus === "all"}
              >
                <div
                  className={`p-2 rounded-lg ${
                    filterStatus === "all" ? "bg-primary/20" : "bg-accent/50"
                  }`}
                >
                  <Calendar
                    className={`h-5 w-5 ${
                      filterStatus === "all"
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">All Schedules</span>
                    <Badge
                      className={`text-xs font-medium border ${
                        filterStatus === "all"
                          ? "bg-primary/20 text-primary border-primary/30"
                          : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                      }`}
                      aria-label={`${schedules.length} total schedules`}
                    >
                      {schedules.length}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Manage all schedules
                  </p>
                </div>
              </button>
            </div>
          </div>
        </Card>

        {/* Enhanced Search and Filters */}
        <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-600">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle className="text-foreground flex items-center gap-2">
                <Search className="h-5 w-5 text-primary" />
                Search & Filter
              </CardTitle>
              <Button
                onClick={handleCreate}
                className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Schedule
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                <Input
                  placeholder="Search by movie name..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    // Clear movie filter when user starts typing to avoid conflicts
                    if (e.target.value && filterMovie !== "all") {
                      setFilterMovie("all");
                    }
                  }}
                  className="pl-10 glass-effect border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong focus:glass-effect-strong"
                  aria-label="Search schedules by movie name"
                />
                {/* Search highlighting effect */}
                {searchTerm && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-md">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-primary/10 to-transparent animate-shimmer"></div>
                  </div>
                )}
                {/* Search results preview */}
                {searchTerm && filteredSchedules.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 p-2 glass-effect-strong border border-primary/30 rounded-lg shadow-xl z-20 backdrop-blur-xl">
                    <div className="text-xs text-muted-foreground mb-1">
                      Found {filteredSchedules.length} schedule
                      {filteredSchedules.length === 1 ? "" : "s"} matching
                      &ldquo;
                      {searchTerm}&rdquo;
                    </div>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {filteredSchedules.slice(0, 3).map((schedule) => (
                        <div
                          key={schedule.id}
                          className="text-sm text-foreground p-1 hover:bg-primary/10 rounded transition-colors duration-200"
                        >
                          <span className="font-medium">
                            {schedule.movie.name}
                          </span>
                          <span className="text-muted-foreground ml-2">
                            {schedule.cinemaRoom.name} •{" "}
                            {formatDate(schedule.start_movie_time)}
                          </span>
                        </div>
                      ))}
                      {filteredSchedules.length > 3 && (
                        <div className="text-xs text-muted-foreground text-center py-1 border-t border-border/50">
                          +{filteredSchedules.length - 3} more results
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <select
                value={filterMovie}
                onChange={(e) => {
                  setFilterMovie(e.target.value);
                  // Clear search term when selecting a specific movie to avoid conflicts
                  if (e.target.value !== "all") {
                    setSearchTerm("");
                  }
                }}
                className="glass-effect border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                aria-label="Filter by movie"
              >
                <option value="all">All Movies</option>
                {movies.map((movie) => (
                  <option key={movie.id} value={movie.id.toString()}>
                    {movie.name}
                  </option>
                ))}
              </select>
              <select
                value={filterRoom}
                onChange={(e) => setFilterRoom(e.target.value)}
                className="glass-effect border border-border/50 rounded-lg px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                aria-label="Filter by cinema room"
              >
                <option value="all">All Rooms</option>
                {cinemaRooms.map((room) => (
                  <option key={room.id} value={room.id.toString()}>
                    {room.cinema_room_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="glass-effect border-border/50 focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by date"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowDeleted(!showDeleted)}
                  className={`glass-effect border-border/50 hover:border-primary/50 transition-all duration-300 ${
                    showDeleted
                      ? "bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20"
                      : "hover:bg-primary/10"
                  }`}
                  aria-label={`${
                    showDeleted ? "Hide" : "Show"
                  } deleted schedules`}
                  aria-pressed={showDeleted}
                >
                  {showDeleted ? (
                    <Eye className="h-4 w-4 mr-2" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 mr-2" />
                  )}
                  {showDeleted ? "Active" : "Deleted"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="glass-effect border-border/50 hover:border-primary/50 transition-all duration-300"
                  aria-label="Clear all filters"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Clear
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setViewMode(viewMode === "grid" ? "list" : "grid")
                  }
                  className="glass-effect border-border/50 hover:border-primary/50 transition-all duration-300"
                  aria-label={`Switch to ${
                    viewMode === "grid" ? "list" : "grid"
                  } view`}
                  aria-pressed={viewMode === "grid"}
                >
                  {viewMode === "grid" ? (
                    <List className="h-4 w-4" />
                  ) : (
                    <Grid3X3 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Results Section */}
        {filteredSchedules.length > 0 ? (
          <>
            <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-800">
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>
                      {filteredSchedules.length === 0 ? (
                        "No schedules to display"
                      ) : (
                        <>
                          Showing {filteredSchedules.length} of{" "}
                          {Array.isArray(schedules) ? schedules.length : 0}{" "}
                          schedules
                          {filterStatus !== "all" && (
                            <span className="ml-2 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs">
                              Filtered by: {filterStatus}
                            </span>
                          )}
                          {showDeleted && (
                            <span className="ml-2 px-2 py-1 bg-red-500/10 text-red-400 border border-red-500/30 rounded-md text-xs">
                              Showing deleted schedules
                            </span>
                          )}
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {viewMode === "grid" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredSchedules.map((schedule, index) => (
                      <Card
                        key={schedule.id}
                        className="glass-effect border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 backdrop-blur-sm hover:glass-effect-strong group animate-fade-in-up"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <CardContent className="p-4">
                          <div className="space-y-4">
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors duration-300">
                                  <Film className="h-4 w-4 text-primary flex-shrink-0" />
                                </div>
                                <h4 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-300">
                                  {schedule.movie.name}
                                </h4>
                                {getScheduleStatus(schedule) ===
                                  "completed" && (
                                  <div
                                    className="p-1 bg-muted/50 rounded-full"
                                    title="Schedule is completed and cannot be edited"
                                  >
                                    <Lock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                                  </div>
                                )}
                              </div>
                              {getStatusBadge(schedule)}
                            </div>

                            {/* Enhanced Schedule Details */}
                            <div className="space-y-3">
                              <div className="flex items-center gap-3 text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                                <div className="p-1.5 bg-emerald-500/10 rounded-md">
                                  <Calendar className="h-3 w-3 text-emerald-400" />
                                </div>
                                <span className="text-sm font-medium">
                                  {formatDate(schedule.start_movie_time)}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                                <div className="p-1.5 bg-amber-500/10 rounded-md">
                                  <Clock className="h-3 w-3 text-amber-400" />
                                </div>
                                <span className="text-sm font-medium">
                                  {formatTime(schedule.start_movie_time)} -{" "}
                                  {formatTime(schedule.end_movie_time)}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                                <div className="p-1.5 bg-rose-500/10 rounded-md">
                                  <MapPin className="h-3 w-3 text-rose-400" />
                                </div>
                                <span className="text-sm font-medium">
                                  {schedule.cinemaRoom.name}
                                </span>
                              </div>
                            </div>

                            {/* Enhanced Version Badge */}
                            {schedule.version && (
                              <div className="inline-flex items-center gap-2 px-3 py-2 glass-effect border border-primary/30 rounded-lg backdrop-blur-sm hover:glass-effect-strong transition-all duration-300 group-hover:border-primary/50">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-2 h-2 bg-primary rounded-full shadow-lg shadow-primary/50 animate-pulse"></div>
                                  <Monitor className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <span className="text-sm font-medium text-foreground tracking-wide">
                                  {schedule.version.name}
                                </span>
                              </div>
                            )}

                            {/* Enhanced Action Buttons */}
                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleView(schedule)}
                                className="flex-1 glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                                aria-label={`View details for ${schedule.movie.name}`}
                                title={`View details for ${schedule.movie.name}`}
                              >
                                <Eye
                                  className="h-3 w-3 mr-1"
                                  aria-hidden="true"
                                />
                                View
                              </Button>
                              {getScheduleStatus(schedule) !== "completed" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleEdit(schedule)}
                                  className="flex-1 glass-effect border-border/50 text-muted-foreground hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-400 transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                                  aria-label={`Edit ${schedule.movie.name} schedule`}
                                  title={`Edit ${schedule.movie.name} schedule`}
                                >
                                  <Edit
                                    className="h-3 w-3 mr-1"
                                    aria-hidden="true"
                                  />
                                  Edit
                                </Button>
                              )}
                              {schedule.is_deleted ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRestore(schedule.id)}
                                  className="flex-1 glass-effect border-border/50 text-muted-foreground hover:bg-green-500/10 hover:border-green-500/50 hover:text-green-400 transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                                  aria-label={`Restore ${schedule.movie.name} schedule`}
                                  title={`Restore ${schedule.movie.name} schedule`}
                                >
                                  <RotateCcw
                                    className="h-3 w-3 mr-1"
                                    aria-hidden="true"
                                  />
                                  Restore
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDelete(schedule.id)}
                                  className="flex-1 glass-effect border-border/50 text-muted-foreground hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-400 transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                                  aria-label={`Delete ${schedule.movie.name} schedule`}
                                  title={`Delete ${schedule.movie.name} schedule`}
                                >
                                  <Trash2
                                    className="h-3 w-3 mr-1"
                                    aria-hidden="true"
                                  />
                                  Delete
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredSchedules.map((schedule, index) => (
                      <Card
                        key={schedule.id}
                        className="glass-effect border border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 backdrop-blur-sm hover:glass-effect-strong group animate-fade-in-up"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors duration-300">
                                  <Film className="h-5 w-5 text-primary flex-shrink-0" />
                                </div>
                                <h4 className="font-semibold text-foreground truncate group-hover:text-primary transition-colors duration-300">
                                  {schedule.movie.name}
                                </h4>
                                {getScheduleStatus(schedule) ===
                                  "completed" && (
                                  <div
                                    className="p-1 bg-muted/50 rounded-full"
                                    title="Schedule is completed and cannot be edited"
                                  >
                                    <Lock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-emerald-500/10 rounded-md">
                                    <Calendar className="h-4 w-4 text-emerald-400" />
                                  </div>
                                  <span className="font-medium">
                                    {formatDate(schedule.start_movie_time)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-amber-500/10 rounded-md">
                                    <Clock className="h-4 w-4 text-amber-400" />
                                  </div>
                                  <span className="font-medium">
                                    {formatTime(schedule.start_movie_time)} -{" "}
                                    {formatTime(schedule.end_movie_time)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="p-1.5 bg-rose-500/10 rounded-md">
                                    <MapPin className="h-4 w-4 text-rose-400" />
                                  </div>
                                  <span className="font-medium">
                                    {schedule.cinemaRoom.name}
                                  </span>
                                </div>
                                {schedule.version && (
                                  <div className="flex items-center gap-2 px-3 py-1 glass-effect border border-primary/30 rounded-lg">
                                    <Monitor className="h-3 w-3 text-primary" />
                                    <span className="text-primary text-xs font-medium">
                                      {schedule.version.name}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {getStatusBadge(schedule)}
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleView(schedule)}
                                  className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-300"
                                  aria-label={`View details for ${schedule.movie.name}`}
                                  title={`View details for ${schedule.movie.name}`}
                                >
                                  <Eye className="h-3 w-3" aria-hidden="true" />
                                </Button>
                                {getScheduleStatus(schedule) !==
                                  "completed" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleEdit(schedule)}
                                    className="glass-effect border-border/50 text-muted-foreground hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-400 transition-all duration-300"
                                    aria-label={`Edit ${schedule.movie.name} schedule`}
                                    title={`Edit ${schedule.movie.name} schedule`}
                                  >
                                    <Edit
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                )}
                                {schedule.is_deleted ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleRestore(schedule.id)}
                                    className="glass-effect border-border/50 text-muted-foreground hover:bg-green-500/10 hover:border-green-500/50 hover:text-green-400 transition-all duration-300"
                                    aria-label={`Restore ${schedule.movie.name} schedule`}
                                    title={`Restore ${schedule.movie.name} schedule`}
                                  >
                                    <RotateCcw
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleDelete(schedule.id)}
                                    className="glass-effect border-border/50 text-muted-foreground hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-400 transition-all duration-300"
                                    aria-label={`Delete ${schedule.movie.name} schedule`}
                                    title={`Delete ${schedule.movie.name} schedule`}
                                  >
                                    <Trash2
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Pagination - Only show if we have server-side pagination and no client-side filtering */}
                {(pagination?.total || 0) > itemsPerPage &&
                  filterStatus === "all" && (
                    <div className="mt-8 pt-6 border-t border-border/50">
                      <Pagination
                        currentPage={page}
                        totalPages={pagination?.totalPages || 1}
                        totalItems={pagination?.total || 0}
                        itemsPerPage={itemsPerPage}
                        onPageChange={handlePageChange}
                        onItemsPerPageChange={handleItemsPerPageChange}
                        showItemsPerPage={true}
                        itemsPerPageOptions={[6, 12, 24, 48]}
                      />
                    </div>
                  )}

                {/* Show simplified pagination info when client-side filtering is active */}
                {filterStatus !== "all" && filteredSchedules.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-border/50 text-center">
                    <p className="text-sm text-muted-foreground">
                      Showing {filteredSchedules.length} {filterStatus} schedule
                      {filteredSchedules.length === 1 ? "" : "s"}
                      {Array.isArray(schedules) && schedules.length > 0 && (
                        <span> out of {schedules.length} total</span>
                      )}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        ) : (
          <div className="relative overflow-hidden rounded-2xl glass-effect-strong border border-border/50 backdrop-blur-xl shadow-2xl">
            {/* Animated background elements */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-10 left-10 w-20 h-20 bg-primary/5 rounded-full blur-2xl animate-pulse" />
              <div className="absolute bottom-10 right-10 w-16 h-16 bg-violet-500/5 rounded-full blur-xl animate-pulse animation-delay-2000" />
              <div className="absolute top-1/2 left-1/2 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl animate-pulse animation-delay-4000" />
            </div>

            <div className="relative p-16 text-center">
              <div className="flex flex-col items-center gap-8 max-w-lg mx-auto">
                {/* Enhanced icon with animation */}
                <div className="relative">
                  <div className="p-8 bg-gradient-to-br from-primary/10 to-violet-500/10 rounded-full glass-effect-strong shadow-2xl group">
                    <Calendar className="h-16 w-16 text-primary group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
                    {/* Floating elements around icon */}
                    <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary/20 rounded-full animate-float"></div>
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-violet-500/20 rounded-full animate-float animation-delay-2000"></div>
                    <div className="absolute top-1/2 -right-3 w-2 h-2 bg-rose-500/20 rounded-full animate-float animation-delay-1000"></div>
                  </div>
                  {/* Pulsing ring */}
                  <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping"></div>
                </div>

                <div className="space-y-4 animate-fade-in-up animation-delay-200">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                    {searchTerm ||
                    filterMovie !== "all" ||
                    filterRoom !== "all" ||
                    filterDate
                      ? "No matching schedules"
                      : "No schedules yet"}
                  </h2>
                  <p className="text-muted-foreground text-lg leading-relaxed max-w-md">
                    {searchTerm ||
                    filterMovie !== "all" ||
                    filterRoom !== "all" ||
                    filterDate
                      ? "No schedules match your current filters. Try adjusting your search criteria or create a new schedule."
                      : "Ready to create your first schedule? Start organizing movie showtimes and bring your cinema to life."}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up animation-delay-400">
                  {searchTerm ||
                  filterMovie !== "all" ||
                  filterRoom !== "all" ||
                  filterDate ? (
                    <>
                      <Button
                        onClick={clearFilters}
                        variant="outline"
                        className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all duration-300 px-6 py-3"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Clear Filters
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={handleCreate}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-105 px-8 py-4 text-lg relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                      <Plus className="h-5 w-5 mr-2 relative z-10" />
                      <span className="relative z-10">
                        Create First Schedule
                      </span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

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

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        onClose={() =>
          setConfirmationModal((prev) => ({ ...prev, isOpen: false }))
        }
        onConfirm={confirmationModal.onConfirm}
        title={confirmationModal.title}
        message={confirmationModal.message}
        confirmText={confirmationModal.confirmText}
        variant={confirmationModal.variant}
        icon={confirmationModal.icon}
        loading={loading}
      />
    </div>
  );
}
