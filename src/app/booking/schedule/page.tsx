"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Film, 
  Calendar, 
  Clock, 
  ArrowLeft, 
  MapPin, 
  Star, 
  Play,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { getMovieDetails } from "@/api/modules/search";
import type { Movie } from "@/api/types";

export default function SchedulePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const movieId = searchParams.get('movieId');
  
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [currentDateIndex, setCurrentDateIndex] = useState(0);

  // Mock data for dates and times (replace with real API data)
  const availableDates = [
    "2024-02-20",
    "2024-02-21", 
    "2024-02-22",
    "2024-02-23",
    "2024-02-24"
  ];

  const availableTimes = [
    "16:00",
    "17:00", 
    "13:00",
    "19:00",
    "22:00"
  ];

  useEffect(() => {
    if (movieId) {
      fetchMovieDetails();
    }
  }, [movieId]);

  const fetchMovieDetails = async () => {
    try {
      setLoading(true);
      const movieData = await getMovieDetails(movieId!);
      setMovie(movieData);
    } catch (error) {
      console.error('Error fetching movie details:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", { 
      weekday: "short",
      day: "2-digit",
      month: "2-digit"
    });
  };

  const getDateDay = (dateString: string) => {
    const date = new Date(dateString);
    return date.getDate().toString();
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedTime(null); // Reset time when date changes
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleBack = () => {
    router.back();
  };

  const handleReservation = () => {
    if (selectedDate && selectedTime) {
      // Navigate back to booking flow with selected date and time
      router.push(`/booking?movieId=${movieId}&date=${selectedDate}&time=${selectedTime}`);
    }
  };

  const goToPreviousDate = () => {
    if (currentDateIndex > 0) {
      setCurrentDateIndex(prev => prev - 1);
    }
  };

  const goToNextDate = () => {
    if (currentDateIndex < availableDates.length - 3) {
      setCurrentDateIndex(prev => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Đang tải thông tin phim...</p>
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex items-center justify-center">
        <div className="text-center">
          <Film className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">Không tìm thấy phim</h2>
          <p className="text-muted-foreground mb-4">Phim bạn đang tìm kiếm không tồn tại</p>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Hero Section */}
      <div className="relative h-96 overflow-hidden">
        {/* Background Image */}
        {movie.banner && (
          <img
            src={movie.banner}
            alt={movie.name}
            className="w-full h-full object-cover"
          />
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        
        {/* Navigation */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <Button
            onClick={handleBack}
            variant="ghost"
            size="sm"
            className="bg-black/20 hover:bg-black/40 text-white backdrop-blur-sm"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="bg-black/20 hover:bg-black/40 text-white backdrop-blur-sm"
          >
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full mx-1"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
          </Button>
        </div>

        {/* Movie Info */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl font-bold text-white mb-2">{movie.name}</h1>
          <h2 className="text-xl text-gray-300 mb-4">Across the Spider-Verse</h2>
          
          {/* Movie Meta */}
          <div className="flex items-center gap-4 text-sm text-gray-300">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{movie.duration} phút</span>
            </div>
            {movie.nation && (
              <div className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span>{movie.nation}</span>
              </div>
            )}
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span>4.5/5</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Movie Synopsis */}
        {movie.content && (
          <Card className="p-6 mb-8 bg-card/80 backdrop-blur-sm border border-border/50">
            <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
              <Film className="h-5 w-5 text-primary" />
              Tóm tắt phim
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {movie.content.length > 200 
                ? `${movie.content.substring(0, 200)}... ` 
                : movie.content
              }
              {movie.content.length > 200 && (
                <button className="text-primary hover:underline">đọc thêm</button>
              )}
            </p>
          </Card>
        )}

        {/* Date and Time Selection */}
        <Card className="p-6 bg-card/80 backdrop-blur-sm border border-border/50">
          <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Chọn ngày và giờ
          </h3>

          {/* Date Selection */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-muted-foreground">Chọn ngày</h4>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToPreviousDate}
                  disabled={currentDateIndex === 0}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goToNextDate}
                  disabled={currentDateIndex >= availableDates.length - 3}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="flex gap-3 overflow-hidden">
              {availableDates.slice(currentDateIndex, currentDateIndex + 5).map((date, index) => (
                <button
                  key={date}
                  onClick={() => handleDateSelect(date)}
                  className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-16 rounded-xl border-2 transition-all duration-300 ${
                    selectedDate === date
                      ? 'border-primary bg-primary/10 text-primary shadow-lg shadow-primary/20'
                      : 'border-border hover:border-primary/50 text-muted-foreground hover:text-primary'
                  }`}
                >
                  <span className="text-xs font-medium">{formatDate(date).split(' ')[0]}</span>
                  <span className="text-lg font-bold">{getDateDay(date)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Time Selection */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-4">Chọn giờ</h4>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {availableTimes.map((time) => (
                <button
                  key={time}
                  onClick={() => handleTimeSelect(time)}
                  className={`p-3 rounded-xl border-2 transition-all duration-300 text-center ${
                    selectedTime === time
                      ? 'border-primary bg-primary/10 text-primary shadow-lg shadow-primary/20'
                      : 'border-border hover:border-primary/50 text-muted-foreground hover:text-primary'
                  }`}
                >
                  <span className="text-sm font-semibold">{time}</span>
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Reservation Button */}
        <div className="mt-8">
          <Button
            onClick={handleReservation}
            disabled={!selectedDate || !selectedTime}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
          >
            <Play className="h-5 w-5 mr-2" />
            Đặt vé
          </Button>
        </div>
      </div>
    </div>
  );
} 