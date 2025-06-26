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
    return new Date(timeString).toLocaleTimeString('vi-VN', {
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
                <strong>Phân loại:</strong> <span className={styles.rating}>{movie.rating}</span> Phim phổ biến đến người xem từ 18 tuổi trở lên
              </div>
            )}
            {movie.format && (
              <div>
                <strong>Định dạng:</strong> <span className={styles.format}>{movie.format}</span>
              </div>
            )}
            {movie.director && (
              <div>
                <strong>Đạo diễn:</strong> {movie.director}
              </div>
            )}
            {movie.cast && (
              <div>
                <strong>Diễn viên:</strong> {movie.cast.join(', ')}
              </div>
            )}
            {movie.genre && (
              <div>
                <strong>Thể loại:</strong> {movie.genre}
              </div>
            )}
            {movie.releaseDate && (
              <div>
                <strong>Khởi chiếu:</strong> {new Date(movie.releaseDate).toLocaleDateString('vi-VN')}
              </div>
            )}
            {movie.duration && (
              <div>
                <strong>Thời lượng:</strong> {movie.duration} phút
              </div>
            )}
            {movie.language && (
              <div>
                <strong>Ngôn ngữ:</strong> {movie.language}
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
            locale="vi-VN"
          />
        </div>

        <div className={styles.showtimeSection}>
          <h2>Lịch chiếu - {selectedDate.toLocaleDateString('vi-VN')}</h2>
          {filteredShowtimes.length > 0 && (
            <div className={styles.theaterInfo}>
              <h3>TixCiné</h3>
              <p>Tầng T Saigon Hitech Park, Phường Tân Phú, Thủ Đức, Hồ Chí Minh</p>
              <div className={styles.theaterAmenities}>
                <span className={styles.amenityTag}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.51-3.49L17.5 6.5 9.99 9.99 6.5 17.5zm5.5-6.6c.61 0 1.1.49 1.1 1.1s-.49 1.1-1.1 1.1-1.1-.49-1.1-1.1.49-1.1 1.1-1.1z" fill="currentColor"/>
                  </svg>
                  Phòng chiếu 3D
                </span>
                <span className={styles.amenityTag}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-9 4h2v2h-2V6zm0 4h2v2h-2v-2zm-4-4h2v2H7V6zm0 4h2v2H7v-2zm12 8H5V4h1.41l1.39 1.39L9.59 4H14l1.59 1.59L17.41 4H19v14z" fill="currentColor"/>
                  </svg>
                  Phụ đề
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
                    ({Math.round((new Date(showtime.end_movie_time).getTime() - new Date(showtime.start_movie_time).getTime()) / (1000 * 60))} phút)
                  </div>
                </div>
                <div className={styles.room}>Phòng {showtime.cinema_room_id}</div>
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