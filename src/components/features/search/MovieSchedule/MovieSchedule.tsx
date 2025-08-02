"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "react-oidc-context";
import styles from "./MovieSchedule.styles";
import { MovieScheduleProps } from "./MovieSchedule.types";
import { schedulesApi } from "@/api/modules/schedules";
import { Schedule } from "@/api/types";

const MovieSchedule = ({ movie, onClose }: MovieScheduleProps) => {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [availableDates, setAvailableDates] = useState<Array<{value: string, display: string}>>([]);
  const [availableTimes, setAvailableTimes] = useState<Array<{time: string, schedule: Schedule}>>([]);
  const [allSchedules, setAllSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        setLoading(true);
        const allSchedules = await schedulesApi.getAllUser();
        
        // Filter schedules for this movie and not deleted
        const movieSchedules = allSchedules.filter(schedule => {
          const hasMovie = schedule.movie && schedule.movie.id === movie.id;
          const isNotDeleted = !schedule.is_deleted;
          const isFuture = new Date(schedule.start_movie_time) > new Date();
          
          return hasMovie && isNotDeleted && isFuture;
        });
        
        setAllSchedules(movieSchedules);
        
        // Extract unique dates
        const uniqueDates = Array.from(new Set(
          movieSchedules.map(schedule => {
            const date = new Date(schedule.start_movie_time);
            return date.toISOString().split('T')[0];
          })
        )).sort();
        
        const dateOptions = uniqueDates.map(dateStr => {
          const date = new Date(dateStr);
          return {
            value: dateStr,
            display: date.toLocaleDateString('en-US', { 
              weekday: 'short', 
              day: '2-digit', 
              month: '2-digit' 
            })
          };
        });
        
        setAvailableDates(dateOptions);
      } catch (error) {
        console.error('Error fetching schedules:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSchedules();
  }, [movie.id]);
  
  // Update available times when date is selected
  useEffect(() => {
    if (selectedDate && allSchedules.length > 0) {
      const timesForDate = allSchedules
        .filter(schedule => {
          const scheduleDate = new Date(schedule.start_movie_time).toISOString().split('T')[0];
          return scheduleDate === selectedDate;
        })
        .map(schedule => ({
          time: new Date(schedule.start_movie_time).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }),
          schedule
        }))
        .sort((a, b) => a.time.localeCompare(b.time));
      
      setAvailableTimes(timesForDate);
    } else {
      setAvailableTimes([]);
    }
  }, [selectedDate, allSchedules]);

  const handleTimeSelect = (timeOption: {time: string, schedule: Schedule}) => {
    setSelectedSchedule(timeOption.schedule);
  };

  const handleBooking = () => {
    if (!user) {
      router.push("/login");
      return;
    }

    if (!selectedDate) {
      alert("Please select a showtime date");
      return;
    }
    if (!selectedSchedule) {
      alert("Vui lòng chọn giờ chiếu");
      return;
    }
    
    // Redirect to booking page with schedule ID
    router.push(`/booking?scheduleId=${selectedSchedule.id}`);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.ticketCard}>
        {/* Close Button */}
        <button 
          onClick={onClose}
          className={styles.closeButton}
        >
          ×
        </button>

        {/* Movie Poster and Info */}
        <div className={styles.movieSection}>
          <div className={styles.posterContainer}>
            <img 
              src={movie.thumbnail || '/placeholder-movie.png'} 
              alt={movie.name}
              className={styles.moviePoster}
            />
          </div>
          <div className={styles.movieInfo}>
            <h2 className={styles.movieTitle}>{movie.name}</h2>
            <div className={styles.movieDetails}>
              <span className={styles.duration}>
                {movie.limited_age || '12+'} | 
                {movie.duration ? `${Math.floor(movie.duration / 60)}h ${movie.duration % 60}min` : '2h 9min'} |
              </span>
              <span className={styles.genre}>
                {movie.gernes?.map(genre => genre.genre_name || genre.name).join(', ') || 'Action, Adventure, Sci-Fi'}
              </span>
            </div>
          </div>
        </div>

        {/* Cinema Info */}
        <div className={styles.cinemaInfo}>
          <div className={styles.locationIcon}>📍</div>
          <span className={styles.cinemaName}>TixCiné Cinema</span>
        </div>

        {/* Date and Time Selection */}
        <div className={styles.selectionSection}>
          <div className={styles.dateSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>DATE</span>
            </div>
            <div className={styles.dateGrid}>
              {loading ? (
                <div className={styles.loading}>Loading...</div>
              ) : availableDates.length === 0 ? (
                <div className={styles.noData}>No schedules available</div>
              ) : (
                availableDates.map((date) => (
                  <button
                    key={date.value}
                    className={`${styles.dateButton} ${
                      selectedDate === date.value ? styles.active : ""
                    }`}
                    onClick={() => {
                      setSelectedDate(prev => prev === date.value ? "" : date.value);
                      setSelectedSchedule(null);
                    }}
                  >
                    {date.display}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className={styles.timeSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>TIME</span>
            </div>
            <div className={styles.timeGrid}>
              {availableTimes.length === 0 ? (
                <div className={styles.noData}>
                  {selectedDate ? "No showtimes available" : "Please select a date"}
                </div>
              ) : (
                availableTimes.map((timeOption) => (
                  <button
                    key={`${timeOption.schedule.id}-${timeOption.time}`}
                    className={`${styles.timeButton} ${
                      selectedSchedule?.id === timeOption.schedule.id ? styles.active : ""
                    }`}
                    onClick={() => handleTimeSelect(timeOption)}
                  >
                    {timeOption.time}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Ticket Details */}
        {selectedSchedule && (
          <div className={styles.ticketDetails}>
            <div className={styles.detailRow}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>DATE</span>
                <span className={styles.detailValue}>
                  {new Date(selectedDate).toLocaleDateString('en-US', { 
                    day: '2-digit', 
                    month: 'short' 
                  })}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>TIME</span>
                <span className={styles.detailValue}>
                  {new Date(selectedSchedule.start_movie_time).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                  })}
                </span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>ROOM</span>
                <span className={styles.detailValue}>{selectedSchedule.cinemaRoom?.name || '14'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Dotted Line */}
        <div className={styles.dottedLine}></div>

        {/* Booking Button */}
        <button 
          className={styles.bookingButton}
          onClick={handleBooking}
          disabled={!selectedDate || !selectedSchedule || loading}
        >
          Select Seats
        </button>
      </div>
    </div>
  );
};

export default MovieSchedule;