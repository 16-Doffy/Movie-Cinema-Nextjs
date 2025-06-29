'use client';

import React from 'react';
import RoomShowtime from '@/components/features/Room&Showtime';
import { Movie } from '@/components/features/Room&Showtime/Room&showtime.types';

const mockMovie: Movie = {
  id: 1,
  name: '28 YEARS LATER: 28 NĂM SAU TẬN THẾ',
  duration: 114,
  releaseDate: '2025-06-20',
  director: 'Danny Boyle',
  cast: ['Jack O\'Connell', 'Aaron Taylor-Johnson'],
  genre: 'Horror',
  rating: 'T18',
  format: '2D',
  description: 'Một nhóm người sống sót sau cơn thịnh nộ của virus sống trên một hòn đảo nhỏ. Khi một người trong nhóm rời khỏi hòn đảo để làm nhiệm vụ vào đất liền, anh ta phát hiện ra những bí mật, điều kỳ diệu và nỗi kinh hoàng đã biến đổi tất cả mọi người.',
  poster: '/Phim.jpg',
  language: 'Phụ đề'
};

export default function RoomShowtimePage() {
  return <RoomShowtime movie={mockMovie} />;
}