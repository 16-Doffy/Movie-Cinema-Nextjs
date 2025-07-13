"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { MovieSelection } from "./MovieSelection";
import { getCinemaRoomMap } from "@/lib/cinema-rooms";
import { CinemaRoom } from "@/api/modules/cinema-rooms";
import { Pagination } from "@/components/ui/pagination";
import { useEmployeeBookingMovies } from "@/hooks/features/use-employee-booking-movies";
import type { EmployeeBookingMovie, EmployeeBookingSchedule } from "@/api/types";

interface MovieScheduleContainerProps {
  schedules: EmployeeBookingSchedule[];
  schedulesTimeout: boolean;
  selectedDate: string;
  availableDates: string[];
  selectedMovie: EmployeeBookingMovie | null;
  selectedSchedule: EmployeeBookingSchedule | null;
  onDateSelection: (date: string) => void;
  onMovieSelect: (movie: EmployeeBookingMovie) => void;
  onScheduleSelect: (schedule: EmployeeBookingSchedule) => void;
  onNext: () => void;
}

export const MovieScheduleContainer = (props: MovieScheduleContainerProps) => {
  const [cinemaRoomMap, setCinemaRoomMap] = useState<Record<number, CinemaRoom>>({});
  const [roomsLoading, setRoomsLoading] = useState(true);

  // Use the new employee booking movies hook with pagination and search
  const {
    movies,
    loading: moviesLoading,
    error: moviesError,
    searchTerm,
    currentPage,
    itemsPerPage,
    totalPages,
    totalItems,
    setSearchTerm,
    setCurrentPage,
    setItemsPerPage,
    clearSearch,
  } = useEmployeeBookingMovies();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const roomMap = await getCinemaRoomMap();
        setCinemaRoomMap(roomMap);
      } catch (error) {
        console.error("Error fetching cinema rooms:", error);
      } finally {
        setRoomsLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // Helper function to get cinema room name
  const getCinemaRoomName = (roomId: number): string => {
    const room = cinemaRoomMap[roomId];
    return room?.cinema_room_name || `Room ${roomId}`;
  };

  // Transform Movie objects to EmployeeBookingMovie format
  const transformedMovies: EmployeeBookingMovie[] = movies.map((movie) => ({
    id: movie.id,
    name: movie.name,
    content: movie.content,
    director: movie.director,
    duration: movie.duration,
    from_date: movie.from_date,
    to_date: movie.to_date,
    production_company: movie.production_company,
    thumbnail: movie.thumbnail,
    banner: movie.banner,
    limited_age: movie.limited_age,
    trailer: movie.trailer,
    nation: movie.nation,
    is_deleted: movie.is_deleted,
    actors: movie.actors,
    gernes: movie.gernes,
    versions: movie.versions,
    description: movie.content, // Using content as description for compatibility
  }));

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search movies by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-10 bg-gray-800/60 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        
        {/* Results info */}
        <div className="text-sm text-gray-400">
          {moviesLoading ? (
            "Loading..."
          ) : (
            `${totalItems} movie${totalItems !== 1 ? 's' : ''} found`
          )}
        </div>
      </div>

      {/* Error message */}
      {moviesError && (
        <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 text-red-200">
          Error loading movies: {moviesError}
        </div>
      )}

      {/* Movie Selection Component */}
      <MovieSelection
        movies={transformedMovies}
        schedules={props.schedules}
        schedulesTimeout={props.schedulesTimeout}
        selectedDate={props.selectedDate}
        availableDates={props.availableDates}
        selectedMovie={props.selectedMovie}
        selectedSchedule={props.selectedSchedule}
        getCinemaRoomName={getCinemaRoomName}
        onDateSelection={props.onDateSelection}
        onMovieSelect={props.onMovieSelect}
        onScheduleSelect={props.onScheduleSelect}
        onNext={props.onNext}
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            showItemsPerPage={true}
            itemsPerPageOptions={[5, 10, 20]}
          />
        </div>
      )}
    </div>
  );
}; 