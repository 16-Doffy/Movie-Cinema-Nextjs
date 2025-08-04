'use client';

import React, { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import * as styles from './Room&showtime.style';
import { RoomShowtimeProps, ShowTime } from './Room&showtime.types';
import { useRoomShowtime } from '@/hooks/features/useRoom&showtime';

const RoomShowtime: React.FC<RoomShowtimeProps> = ({ movie }) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showtimes, setShowtimes] = useState<ShowTime[]>([]);
  const { fetchShowtimes } = useRoomShowtime();

  useEffect(() => {
    const loadShowtimes = async () => {
      try {
        const data = await fetchShowtimes({
          movieId: movie.id.toString(),
          date: selectedDate.toISOString().split('T')[0]
        });
        setShowtimes(data);
      } catch (error) {
        console.error('Failed to load showtimes:', error);
      }
    };

    loadShowtimes();
  }, [fetchShowtimes, movie.id, selectedDate]);

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredShowtimes = showtimes.filter((showtime) => {
    const showtimeDate = new Date(showtime.start_movie_time);
    return (
      showtimeDate.getDate() === selectedDate.getDate() &&
      showtimeDate.getMonth() === selectedDate.getMonth() &&
      showtimeDate.getFullYear() === selectedDate.getFullYear()
    );
  });

  return (
    <div className={styles.container}>
      <div className={styles.movieInfo}>
        <div className={styles.moviePoster}>
          <img src={movie.poster} alt={movie.name} />
        </div>
        <div className={styles.movieDetails}>
          <h1 className={styles.movieTitle}>{movie.name}</h1>
          <p className={styles.movieDescription}>{movie.description}</p>
          <div className={styles.movieMeta}>
            {movie.rating && (
              <div>
                <strong>Rating:</strong> <span className={styles.rating}>{movie.rating}</span> Popular movie suitable for viewers 18 years and older
              </div>
            )}
            {movie.format && (
              <div>
                <strong>Format:</strong> <span className={styles.format}>{movie.format}</span>
              </div>
            )}
            {movie.director && (
              <div>
                <strong>Director:</strong> {movie.director}
              </div>
            )}
            {movie.cast && (
              <div>
                <strong>Cast:</strong> {movie.cast.join(', ')}
              </div>
            )}
            {movie.genre && (
              <div>
                <strong>Genre:</strong> {movie.genre}
              </div>
            )}
            {movie.releaseDate && (
              <div>
                <strong>Release Date:</strong> {new Date(movie.releaseDate).toLocaleDateString('en-US')}
              </div>
            )}
            {movie.duration && (
              <div>
                <strong>Duration:</strong> {movie.duration} minutes
              </div>
            )}
            {movie.language && (
              <div>
                <strong>Language:</strong> {movie.language}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.calendarContainer}>
        <div className={styles.calendar}>
          <Calendar
            onChange={(value) => {
              if (value instanceof Date) {
                setSelectedDate(value);
              }
            }}
            value={selectedDate}
            minDate={new Date()}
            maxDate={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)} // 7 days from now
            locale="en-US"
          />
        </div>

        <div className={styles.showtimeSection}>
          <h2>Showtimes - {selectedDate.toLocaleDateString('en-US')}</h2>
          {filteredShowtimes.length > 0 && (
            <div className={styles.theaterInfo}>
              <h3>TixCiné</h3>
              <p>Floor T Saigon Hitech Park, Tan Phu Ward, Thu Duc, Ho Chi Minh City</p>
              <div className={styles.theaterAmenities}>
                <span className={styles.amenityTag}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.51-3.49L17.5 6.5 9.99 9.99 6.5 17.5zm5.5-6.6c.61 0 1.1.49 1.1 1.1s-.49 1.1-1.1 1.1-1.1-.49-1.1-1.1.49-1.1 1.1-1.1z" fill="currentColor"/>
                  </svg>
                  3D Cinema Hall
                </span>
                <span className={styles.amenityTag}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-9 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4-4h2v2H7V6zm0 4h2v2H7v-2zm12 8H5V4h1.41l1.39 1.39L9.59 4H14l1.59 1.59L17.41 4H19v14z" fill="currentColor"/>
                  </svg>
                  Subtitles
                </span>
              </div>
            </div>
          )}
          <div className={styles.showtimeGrid}> 
            {filteredShowtimes.map((showtime) => (
              <div
                key={showtime.id}
                className={styles.showtimeCard}
                onClick={() => {
                  console.log('Selected showtime:', showtime);
                }}
              >
                <div className={styles.time}>
                  <div>{formatTime(showtime.start_movie_time)} - {formatTime(showtime.end_movie_time)}</div>
                  <div className={styles.duration}>
                    ({Math.round((new Date(showtime.end_movie_time).getTime() - new Date(showtime.start_movie_time).getTime()) / (1000 * 60))} minutes)
                  </div>
                </div>
                <div className={styles.room}>Hall {showtime.cinema_room_id}</div>
                <div className={styles.version}>{showtime.version.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomShowtime;