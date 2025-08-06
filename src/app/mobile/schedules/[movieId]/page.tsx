"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Users, Ticket, Star, Heart, Crown, Clock as ClockIcon, Info } from "lucide-react";
import { movieApi } from "@/api/modules/movies";
import { schedulesApi } from "@/api/modules/schedules";
import { seatsApi } from "@/api/modules/seats";
import { useSocket } from "@/hooks/features/use-socket";
import Cookies from "js-cookie";

export default function MobileSchedulePage() {
  const params = useParams();
  const router = useRouter();
  const movieId = params.movieId as string;

  const [movie, setMovie] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [timeSlotsByDate, setTimeSlotsByDate] = useState<Record<string, any[]>>({});

  // Check authentication
  useEffect(() => {
    const token = Cookies.get("accessToken");
    if (!token) {
      console.log("🔐 No token found, redirecting to login");
      router.push("/login-required");
      return;
    }
  }, [router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [movieData, schedulesData] = await Promise.all([
          movieApi.getMovieById(Number(movieId)),
          schedulesApi.getAllUser()
        ]);

        setMovie(movieData);

        // Filter schedules for this movie
        const movieSchedules = schedulesData.filter(
          (schedule: any) => {
            const movieMatch = schedule.movie_id === Number(movieId) || 
                              (schedule.movie && schedule.movie.id === Number(movieId));
            const isActive = !schedule.is_deleted;
            
            // Filter out schedules that have already started
            const now = new Date();
            const startTime = new Date(schedule.start_movie_time);
            const hasNotStarted = now < startTime;
            
            return movieMatch && isActive && hasNotStarted;
          }
        );
        
        setSchedules(movieSchedules);

        // Extract unique dates from schedules
        const dateMap: Record<string, any[]> = {};
        const uniqueDates: string[] = [];

        movieSchedules.forEach((schedule: any) => {
          const date = new Date(schedule.start_movie_time);
          const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD
          
          if (!dateMap[dateString]) {
            dateMap[dateString] = [];
            uniqueDates.push(dateString);
          }
          
          dateMap[dateString].push(schedule);
        });

        // Sort dates chronologically
        uniqueDates.sort();
        setAvailableDates(uniqueDates);
        setTimeSlotsByDate(dateMap);

        // Auto-select first date if available
        if (uniqueDates.length > 0) {
          setSelectedDate(uniqueDates[0]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (movieId) {
      fetchData();
    }
  }, [movieId]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
    return `${weekday} ${day}`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  };

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleSelectTime = (schedule: any) => {
    setSelectedTime(schedule.id);
  };

  const handleReservation = () => {
    if (selectedDate && selectedTime) {
      router.push(`/mobile/seats/${selectedTime}`);
    }
  };

  const handleBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Loading schedules...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-white mb-2">Movie Not Found</h2>
          <p className="text-gray-400">The requested movie could not be found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden mobile-container">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-20 bg-black/60 backdrop-blur-md border-b border-red-500/20 p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="text-white hover:text-red-400 transition-colors duration-300"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        
        <h1 className="text-white font-bold text-lg">Select Schedule</h1>
        
        <div className="w-6"></div>
      </div>

      {/* Movie Hero Section - Larger like image 2 */}
      <div className="relative h-[75vh] pt-16">
        {/* Movie Poster/Banner */}
        <div className="absolute inset-0">
          <img
            src={movie.banner || movie.thumbnail || "https://via.placeholder.com/400x600?text=No+Image"}
            alt={movie.name}
            className="w-full h-full object-cover"
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/30 to-black/80"></div>
        </div>
        
        {/* Movie Info - Positioned like image 2 */}
        <div className="relative z-10 h-full flex flex-col justify-end p-6">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-lg">
              {movie.name}
            </h2>
            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-red-400 fill-current" />
                <span className="text-red-400 font-semibold">4.8</span>
              </div>
              <span className="text-gray-300 text-sm">Action • Adventure</span>
            </div>
            <p className="text-gray-200 text-sm leading-relaxed line-clamp-2 max-w-xs">
              {movie.content || "Experience the ultimate superhero adventure across the multiverse where legends collide and reality bends..."}
            </p>
          </div>
        </div>
      </div>

      {/* Schedule Selection Section - Smaller bottom section */}
      <div className="relative z-10 bg-black p-6 min-h-[25vh]">
        <h3 className="text-white text-lg font-semibold mb-6 text-center">
          Select date and time
        </h3>

        {/* Date Selection */}
        {availableDates.length > 0 && (
          <div className="mb-6">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {availableDates.map((date) => (
                <button
                  key={date}
                  onClick={() => handleSelectDate(date)}
                  className={`flex-shrink-0 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                    selectedDate === date
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {formatDate(date)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Time Selection */}
        {selectedDate && timeSlotsByDate[selectedDate] && (
          <div className="mb-6">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {timeSlotsByDate[selectedDate].map((schedule) => (
                <button
                  key={schedule.id}
                  onClick={() => handleSelectTime(schedule)}
                  className={`flex-shrink-0 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                    selectedTime === schedule.id
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {formatTime(schedule.start_movie_time)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* No schedules message */}
        {availableDates.length === 0 && (
          <div className="text-center py-4">
            <p className="text-gray-400 text-sm">No schedules available for this movie</p>
          </div>
        )}

        {/* Reservation Button */}
        <button
          onClick={handleReservation}
          disabled={!selectedDate || !selectedTime}
          className={`w-full py-3 rounded-lg font-bold text-white transition-all duration-300 ${
            selectedDate && selectedTime
              ? 'bg-red-600 hover:bg-red-700 shadow-lg'
              : 'bg-gray-700 text-gray-400 cursor-not-allowed'
          }`}
        >
          Reservation
        </button>
      </div>
    </div>
  );
}