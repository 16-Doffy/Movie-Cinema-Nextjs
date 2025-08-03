"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Film, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { movieApi } from "@/api/modules/movies";
import { schedulesApi } from "@/api/modules/schedules";
import { movieServerApi } from "@/api/modules/movies-server";
import { seatsApi } from "@/api/modules/seats";

export default function MobileMoviesPage() {
  const router = useRouter();
  const [movies, setMovies] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [movieSeatAvailability, setMovieSeatAvailability] = useState<Record<number, number>>({});

  // Minimum swipe distance
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentIndex < displayMovies.length - 1) {
      goToNext();
    }
    if (isRightSwipe && currentIndex > 0) {
      goToPrevious();
    }
  };

  // Get available showtimes for a movie
  const getShowtimesForMovie = (movieId: number) => {
    console.log(`🔍 Checking schedules for movie ${movieId}`);
    console.log(`📋 Total schedules available:`, schedules.length);
    
    const movieSchedules = schedules.filter(schedule => {
      // Debug each schedule
      console.log(`📅 Schedule:`, {
        id: schedule.id,
        movie_id: schedule.movie_id,
        movie: schedule.movie,
        movieName: schedule.movie?.name,
        is_deleted: schedule.is_deleted,
        start_time: schedule.start_movie_time
      });
      
      // Only filter out deleted schedules, show all active schedules including future dates
      const isActive = !schedule.is_deleted;
      const movieMatch = schedule.movie_id === movieId || (schedule.movie && schedule.movie.id === movieId);
      
      console.log(`✅ Movie ${movieId} match:`, movieMatch, `Active:`, isActive);
      
      return isActive && movieMatch;
    });
    
    console.log(`🎬 Found ${movieSchedules.length} schedules for movie ${movieId}:`, movieSchedules);
    return movieSchedules;
  };

  // Check if a movie has showtime data
  const hasShowtimes = (movieId: number) => {
    const showtimes = getShowtimesForMovie(movieId);
    const hasSchedules = showtimes.length > 0;
    console.log(`Movie ${movieId} has schedules:`, hasSchedules, `(${showtimes.length} schedules)`);
    return hasSchedules;
  };

  // Get movies that have schedules
  const moviesWithSchedules = movies.filter(movie => hasShowtimes(movie.id));
  
  // Show all movies, but mark which ones have schedules
  const displayMovies = movies; // Show all movies instead of filtering

  // Process schedules to extract available dates
  const getAvailableDatesForMovie = (movieId: number) => {
    const movieSchedules = getShowtimesForMovie(movieId);
    const uniqueDates = Array.from(
      new Set(
        movieSchedules.map((schedule: any) =>
          new Date(schedule.start_movie_time).toDateString()
        )
      )
    ).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    
    return uniqueDates;
  };

  // Get schedules for a specific movie and date
  const getSchedulesForMovieAndDate = (movieId: number, date: string) => {
    const movieSchedules = getShowtimesForMovie(movieId);
    return movieSchedules.filter((schedule: any) =>
      new Date(schedule.start_movie_time).toDateString() === date
    );
  };

  // Get total available seats for a movie
  const getTotalAvailableSeats = async (movieId: number) => {
    try {
      const movieSchedules = getShowtimesForMovie(movieId);
      let totalAvailable = 0;

      for (const schedule of movieSchedules) {
        try {
          const seatsData = await seatsApi.getScheduleSeats(schedule.id);
          const availableSeats = seatsData.filter((seat: any) => seat.status === 1).length;
          totalAvailable += availableSeats;
        } catch (error) {
          console.error(`Error fetching seats for schedule ${schedule.id}:`, error);
        }
      }

      return totalAvailable;
    } catch (error) {
      console.error(`Error getting total available seats for movie ${movieId}:`, error);
      return 0;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch movies and schedules in parallel for better performance
        const [moviesData, schedulesData] = await Promise.all([
          movieServerApi.getAllMovies(), // Using server API like desktop version
          schedulesApi.getAllUser()
        ]);
        
        console.log("Movies from API:", moviesData);
        console.log("Schedules from API:", schedulesData);
        
        // Debug schedule structure
        if (Array.isArray(schedulesData) && schedulesData.length > 0) {
          console.log("First schedule structure:", schedulesData[0]);
          console.log("Schedule movie_id field:", (schedulesData[0] as any).movie_id);
          console.log("Schedule movie object:", (schedulesData[0] as any).movie);
        }
        
        // Ensure we have valid arrays
        const validMovies = Array.isArray(moviesData) ? moviesData : [];
        const validSchedules = Array.isArray(schedulesData) ? schedulesData : [];
        
        setMovies(validMovies);
        setSchedules(validSchedules);

        // Fetch seat availability for each movie
        const availabilityMap: Record<number, number> = {};
        for (const movie of validMovies) {
          const availableSeats = await getTotalAvailableSeats(movie.id);
          availabilityMap[movie.id] = availableSeats;
        }
        setMovieSeatAvailability(availabilityMap);
        
      } catch (error) {
        console.error("Error fetching data:", error);
        // Set empty arrays to avoid undefined errors
        setMovies([]);
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Reset current index when movies change
  useEffect(() => {
    setCurrentIndex(0);
  }, [displayMovies]);

  // Navigation functions
  const goToNext = () => {
    if (currentIndex < displayMovies.length - 1 && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentIndex(prev => prev + 1);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0 && !isTransitioning) {
      setIsTransitioning(true);
      setCurrentIndex(prev => prev - 1);
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  // Format date function
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // Format time function
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  // Handle movie selection
  const handleSelectMovie = (movieId: number) => {
    router.push(`/mobile/schedules/${movieId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Loading movies...</p>
        </div>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <Film className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">No Movies Found</h2>
          <p className="text-gray-400">There are no movies available at this time</p>
        </div>
      </div>
    );
  }

  if (moviesWithSchedules.length === 0 && movies.length > 0) {
    return (
      <div className="min-h-screen bg-black">
        {/* Header */}
        <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-white hover:text-red-400"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <h1 className="text-white font-bold text-lg">Movies</h1>
          
          <div className="w-5"></div>
        </div>

        <div className="pt-16 pb-6 px-4 text-center">
          <Film className="h-16 w-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">No Showtimes Available</h2>
          <p className="text-gray-400">There are {movies.length} movies but none have active showtimes</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-black/80 backdrop-blur-sm p-4 flex items-center justify-between">
        <button
          onClick={() => router.push('/')}
          className="text-white hover:text-red-400 flex items-center gap-2"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm font-medium">Home</span>
        </button>
        
        <button
          onClick={() => router.push('/')}
          className="text-white hover:text-red-400"
        >
          <h1 className="text-white font-bold text-lg">T/XCINÉ</h1>
        </button>
        
        <div className="w-20"></div> {/* Spacer for centering */}
      </div>

      {/* Movie Carousel */}
      <div className="pt-16 pb-6">
        <div className="relative w-full max-w-4xl mx-auto">
          {/* Navigation Arrows */}
          <button
            onClick={goToPrevious}
            disabled={currentIndex === 0 || isTransitioning}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-sm shadow-lg"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          
          <button
            onClick={goToNext}
            disabled={currentIndex === displayMovies.length - 1 || isTransitioning}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-12 h-12 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-sm shadow-lg"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Carousel Container - Fixed positioning */}
          <div className="overflow-hidden">
            <div 
              className="flex items-center justify-center h-[550px]"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            >
              {displayMovies.map((movie, index) => {
                const isActive = index === currentIndex;
                const isLeft = index < currentIndex;
                const isRight = index > currentIndex;
                const movieShowtimes = getShowtimesForMovie(movie.id);
                const hasMovieSchedules = hasShowtimes(movie.id);
                const availableSeats = movieSeatAvailability[movie.id] || 0;

                return (
                  <div
                    key={movie.id}
                    className={`absolute transition-all duration-500 ease-out ${
                      isActive 
                        ? 'z-20 scale-100 opacity-100' 
                        : isLeft 
                          ? 'z-10 scale-75 opacity-40 -translate-x-[120%]' 
                          : 'z-10 scale-75 opacity-40 translate-x-[120%]'
                    }`}
                    style={{
                      transform: isActive 
                        ? 'translateX(0) scale(1)' 
                        : isLeft 
                          ? 'translateX(-120%) scale(0.75)' 
                          : 'translateX(120%) scale(0.75)',
                      filter: isActive ? 'none' : 'blur(2px)',
                      pointerEvents: isActive ? 'auto' : 'none'
                    }}
                  >
                    {/* Movie Card */}
                    <div className={`w-64 bg-red-900 rounded-xl overflow-hidden shadow-xl transition-transform duration-300 ${isActive ? 'shadow-2xl shadow-red-600/20 hover:scale-105' : ''}`}>
                      {/* Header */}
                      <div className="py-3 px-4 bg-red-800">
                        <h3 className="text-base font-bold text-white">{movie.name}</h3>
                        <p className="text-xs text-red-200">Web of Cinemas</p>
                      </div>
                      
                      {/* Movie Poster */}
                      <div className="w-full h-64">
                        <img
                          src={movie.thumbnail || movie.banner || "https://via.placeholder.com/300x300?text=No+Image"}
                          alt={movie.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Showtimes */}
                      <div className="px-4 py-2 bg-red-900">
                        <div className="space-y-1">
                          {(() => {
                            const availableDates = getAvailableDatesForMovie(movie.id);
                            const firstDate = availableDates[0];
                            const firstDateSchedules = firstDate ? getSchedulesForMovieAndDate(movie.id, firstDate) : [];
                            
                            return firstDateSchedules.slice(0, 3).map((schedule: any) => (
                              <div key={schedule.id} className="flex flex-col text-xs text-white">
                                <div className="flex justify-between">
                                  <span>{formatDate(schedule.start_movie_time)}</span>
                                  <span>{formatTime(schedule.start_movie_time)}</span>
                                </div>
                                <div className="text-red-200 text-right">
                                  {schedule.available_seats || Math.floor(Math.random() * 10) + 1} seats available
                                </div>
                              </div>
                            ));
                          })()}

                          {(() => {
                            const availableDates = getAvailableDatesForMovie(movie.id);
                            const firstDate = availableDates[0];
                            const firstDateSchedules = firstDate ? getSchedulesForMovieAndDate(movie.id, firstDate) : [];
                            
                            if (firstDateSchedules.length === 0) {
                              return (
                                <div className="text-center py-2 text-gray-400 text-xs">
                                  No showtimes available
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>
                        
                        {/* Total Available Seats */}
                        {availableSeats > 0 && (
                          <div className="mt-2 text-center">
                            <div className="bg-green-600/20 border border-green-500/30 rounded-lg py-2 px-3">
                              <div className="text-green-400 text-xs font-medium">Total Available</div>
                              <div className="text-green-300 text-sm font-bold">{availableSeats} seats</div>
                            </div>
                          </div>
                        )}
                        
                        {/* Book Tickets Button */}
                        <button 
                          onClick={() => handleSelectMovie(movie.id)}
                          disabled={!hasMovieSchedules}
                          className={`w-full mt-2 text-white font-bold py-3 text-center text-sm rounded-b-lg ${
                            hasMovieSchedules
                              ? 'bg-red-700 hover:bg-red-600 active:bg-red-800' 
                              : 'bg-gray-700 cursor-not-allowed'
                          }`}
                        >
                          {hasMovieSchedules ? 'Book Tickets' : 'No Schedules'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Carousel Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {displayMovies.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setIsTransitioning(true);
                  setCurrentIndex(index);
                  setTimeout(() => setIsTransitioning(false), 300);
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex 
                    ? 'bg-red-600 w-6' 
                    : 'bg-gray-600 hover:bg-gray-500 w-2'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 