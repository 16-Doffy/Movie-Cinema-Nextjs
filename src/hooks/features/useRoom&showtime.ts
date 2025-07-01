import { useCallback } from 'react';
import { buildUrl } from '@/api/utils';
import { ShowTime } from '@/components/features/Room&Showtime/Room&showtime.types';

export const useRoomShowtime = () => {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2NvdW50X2lkIjoiZTBkMWYxMDMtOGY5Mi00Nzk4LWI2N2UtMWJiM2JlYTA3NjUyIiwidXNlcm5hbWUiOiJzaHUxMjMiLCJyb2xlX2lkIjoyLCJpYXQiOjE3NTA5MDkwMjQsImV4cCI6MTc1MDkxOTgyNH0.oFwN0FknwSLU1iwUjddKyVOqdRXNI5sPqggyp09FOTI';

  const fetchShowtimes = useCallback(async (params?: {
    movieId?: string;
    date?: string;
    cinemaRoomId?: string;
  }): Promise<ShowTime[]> => {
    try {
      const queryParams = new URLSearchParams();
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value) queryParams.append(key, value);
        });
      }

      const response = await fetch(buildUrl(`/schedules?${queryParams}`), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json; charset=utf-8'
        },
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || `Failed to fetch showtimes: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching showtimes:', error);
      throw error;
    }
  }, []);

  return {
    fetchShowtimes
  };
};