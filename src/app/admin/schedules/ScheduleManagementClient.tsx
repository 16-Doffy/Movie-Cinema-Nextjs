"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Spinner from "@/components/ui/Spinner";
import { Plus, Search, Calendar, Clock, MapPin, Film, Edit, Trash2, Eye, List, Grid } from "lucide-react";
import { useAdminSchedules } from "@/hooks/features/use-admin-schedules";
import { Schedule } from "@/api/types";
import ScheduleForm from "@/components/admin/schedules/ScheduleForm";
import ScheduleDetails from "@/components/admin/schedules/ScheduleDetails";
import ScheduleCalendar from "@/components/admin/schedules/ScheduleCalendar";
import { formatDate, formatTime } from "@/lib/utils";
import { movieServerApi } from "@/api/modules/movies-server";
import { Movie } from "@/api/modules/movies";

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
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [movies, setMovies] = useState<Movie[]>([]);

  // Load movies for filter
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const moviesData = await movieServerApi.getAllMovies();
        setMovies(moviesData || []);
      } catch (error) {
        console.error("Error fetching movies:", error);
      }
    };
    fetchMovies();
  }, []);

  // Filter schedules based on search term (for list view)
  const filteredSchedules = schedules.filter((schedule) =>
    schedule.movie.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Schedule Management</h1>
          <p className="text-muted-foreground">Manage movie schedules and showtimes</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('calendar')}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Calendar
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="flex items-center gap-2"
            >
              <List className="h-4 w-4" />
              List
            </Button>
          </div>
          <Button onClick={handleCreate} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-800">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Conditional Content Based on View Mode */}
      {viewMode === 'calendar' ? (
        <ScheduleCalendar
          schedules={schedules}
          movies={movies.map(movie => ({ id: movie.id, name: movie.name }))}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
        />
      ) : (
        <>
          {/* Search and Filter for List View */}
          <Card>
            <CardHeader>
              <CardTitle>Search & Filter</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search by movie name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Schedules List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <List className="h-5 w-5" />
                Schedules ({filteredSchedules.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8">
                  <Spinner />
                </div>
              ) : filteredSchedules.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchTerm ? "No schedules found matching your search." : "No schedules available."}
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {filteredSchedules.map((schedule) => (
                    <Card key={schedule.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          {/* Movie Title */}
                          <div className="flex items-center gap-2">
                            <Film className="h-4 w-4 text-primary" />
                            <h3 className="font-semibold truncate">{schedule.movie.name}</h3>
                          </div>

                          {/* Schedule Info */}
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(schedule.start_movie_time)}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>
                                {formatTime(schedule.start_movie_time)} - {formatTime(schedule.end_movie_time)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              <span>Room {schedule.cinema_room_id}</span>
                            </div>
                          </div>

                          {/* Version Badge */}
                          {schedule.version && (
                            <Badge variant="secondary" className="text-xs">
                              {schedule.version.name}
                            </Badge>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2 pt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleView(schedule)}
                              className="flex-1"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(schedule)}
                              className="flex-1"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDelete(schedule.id)}
                              className="flex-1 text-red-600 hover:text-red-700"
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
        </>
      )}

      {/* Form Modal */}
      {showForm && (
        <ScheduleForm
          schedule={editingSchedule}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          loading={loading}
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
  );
} 