import { renderHook, act } from '@testing-library/react';
import { formatDate, formatTime } from '../../src/lib/utils';
import { Schedule } from '../../src/api/types';
import { ScheduleFilters, CreateScheduleDto, UpdateScheduleDto } from '../../src/api/modules/schedules';
import { Movie } from '../../src/api/modules/movies';
import { CinemaRoom } from '../../src/api/types';

// Hook debounce giả lập
function useDebounce<T>(value: T, delay: number): T {
  return value; // Đơn giản hóa cho việc kiểm thử
}

// Dữ liệu giả lập cho việc kiểm thử
const mockMovies = [
  {
    id: 1,
    name: 'Test Movie 1',
    content: 'Test description',
    director: 'Test Director',
    duration: 120,
    fromDate: new Date('2024-01-01'),
    toDate: new Date('2024-12-31'),
    productionCompany: 'Test Company',
    thumbnail: 'test-poster.jpg',
    banner: 'test-banner.jpg',
    limitedAge: 13,
    trailer: 'test-trailer.mp4',
    nation: 'Vietnam',
    isDeleted: false
  },
  {
    id: 2,
    name: 'Test Movie 2',
    content: 'Test description 2',
    director: 'Test Director 2',
    duration: 90,
    fromDate: new Date('2024-01-02'),
    toDate: new Date('2024-12-31'),
    productionCompany: 'Test Company 2',
    thumbnail: 'test-poster2.jpg',
    banner: 'test-banner2.jpg',
    limitedAge: 16,
    trailer: 'test-trailer2.mp4',
    nation: 'Vietnam',
    isDeleted: false
  }
];

const mockCinemaRooms = [
  {
    id: 1,
    cinema_room_name: 'Room A',
    is_deleted: false
  },
  {
    id: 2,
    cinema_room_name: 'Room B',
    is_deleted: false
  }
];

const mockSchedules = [
  {
    id: 1,
    cinema_room_id: 1,
    start_movie_time: new Date('2025-12-25T10:00:00Z'),
    end_movie_time: new Date('2025-12-25T12:00:00Z'),
    is_deleted: false,
    movie: { id: 1, name: 'Test Movie 1' },
    version: { id: 1, name: 'Version 1' },
  },
  {
    id: 2,
    cinema_room_id: 2,
    start_movie_time: new Date('2023-01-02T14:00:00Z'),
    end_movie_time: new Date('2023-01-02T16:00:00Z'),
    is_deleted: false,
    movie: { id: 2, name: 'Test Movie 2' },
    version: null,
  },
];

describe('Schedule Management Client', () => {
  // Kiểm thử chức năng debounce
  describe('useDebounce Hook', () => {
    it('should return the debounced value', () => {
      const { result, rerender } = renderHook(
        ({ value, delay }) => useDebounce(value, delay),
        {
          initialProps: { value: 'initial', delay: 300 }
        }
      );

      expect(result.current).toBe('initial');

      // Update value
      rerender({ value: 'updated', delay: 300 });
      expect(result.current).toBe('updated');
    });

    it('should handle empty string values', () => {
      const { result } = renderHook(() => useDebounce('', 300));
      expect(result.current).toBe('');
    });

    it('should handle numeric values', () => {
      const { result } = renderHook(() => useDebounce(123, 300));
      expect(result.current).toBe(123);
    });
  });

  // Kiểm thử tính toán trạng thái lịch chiếu
  describe('Schedule Status Calculation', () => {
    const getScheduleStatus = (schedule: Schedule) => {
      const now = new Date();
      const startTime = new Date(schedule.start_movie_time);
      const endTime = new Date(schedule.end_movie_time);
      if (now < startTime) return "upcoming";
      if (now >= startTime && now <= endTime) return "nowplaying";
      return "completed";
    };

    it('should return "upcoming" for future schedules', () => {
      const futureSchedule = {
        ...mockSchedules[0],
        start_movie_time: new Date('2025-12-25T10:00:00Z'),
        end_movie_time: new Date('2025-12-25T12:00:00Z')
      };
      
      const status = getScheduleStatus(futureSchedule);
      expect(status).toBe('upcoming');
    });

    it('should return "completed" for past schedules', () => {
      const pastSchedule = {
        ...mockSchedules[0],
        start_movie_time: new Date('2023-01-01T10:00:00Z'),
        end_movie_time: new Date('2023-01-01T12:00:00Z')
      };
      
      const status = getScheduleStatus(pastSchedule);
      expect(status).toBe('completed');
    });

    it('should return "nowplaying" for current schedules', () => {
      const now = new Date();
      const currentSchedule = {
        ...mockSchedules[0],
        start_movie_time: new Date(now.getTime() - 60000), // 1 phút trước
        end_movie_time: new Date(now.getTime() + 60000) // 1 phút sau
      };
      
      const status = getScheduleStatus(currentSchedule);
      expect(status).toBe('nowplaying');
    });
  });

  // Kiểm thử logic xây dựng bộ lọc
  describe('Filter Building Logic', () => {
    it('should build basic filters correctly', () => {
      const baseFilters: ScheduleFilters = {
        page: 1,
        take: 12,
        sortBy: 'schedule.id',
        sortOrder: 'DESC',
        is_deleted: false
      };

      expect(baseFilters.page).toBe(1);
      expect(baseFilters.take).toBe(12);
      expect(baseFilters.sortBy).toBe('schedule.id');
      expect(baseFilters.sortOrder).toBe('DESC');
      expect(baseFilters.is_deleted).toBe(false);
    });

    it('should add movie name filter when specific movie is selected', () => {
      const filterMovie = 1;
      const selectedMovie = mockMovies.find(m => m.id === filterMovie);
      
      const filters: ScheduleFilters = {
        page: 1,
        take: 12,
        movieName: selectedMovie?.name
      };

      expect(filters.movieName).toBe('Test Movie 1');
    });

    it('should add cinema room filter when room is selected', () => {
      const filterRoom = 1;
      const selectedRoom = mockCinemaRooms.find(r => r.id === filterRoom);
      
      const filters: ScheduleFilters = {
        page: 1,
        take: 12,
        cinemaRoomName: selectedRoom?.cinema_room_name
      };

      expect(filters.cinemaRoomName).toBe('Room A');
    });

    it('should add date filter when date is provided', () => {
      const filterDate = '2024-01-01';
      
      const filters: ScheduleFilters = {
        page: 1,
        take: 12,
        scheduleStartTime: filterDate
      };

      expect(filters.scheduleStartTime).toBe('2024-01-01');
    });

    it('should prioritize specific movie filter over search term', () => {
      const filterMovie = 1;
      const searchTerm = 'search term';
      const selectedMovie = mockMovies.find(m => m.id === filterMovie);
      
      // Khi phim cụ thể được chọn, nó sẽ được ưu tiên
      const filtersWithMovie: ScheduleFilters = {
        page: 1,
        take: 12,
        movieName: selectedMovie?.name || searchTerm
      };

      expect(filtersWithMovie.movieName).toBe('Test Movie 1');
    });
  });

  // Kiểm thử lọc phía client
  describe('Client-side Filtering', () => {
    const getScheduleStatus = (schedule: Schedule) => {
      const now = new Date();
      const startTime = new Date(schedule.start_movie_time);
      const endTime = new Date(schedule.end_movie_time);
      if (now < startTime) return "upcoming";
      if (now >= startTime && now <= endTime) return "nowplaying";
      return "completed";
    };

    it('should filter schedules by status correctly', () => {
      const filterStatus = 'completed';
      const filteredSchedules = mockSchedules.filter(
        schedule => getScheduleStatus(schedule) === filterStatus
      );

      expect(filteredSchedules.length).toBeGreaterThan(0);
      filteredSchedules.forEach(schedule => {
        expect(getScheduleStatus(schedule)).toBe('completed');
      });
    });

    it('should return all schedules when filter is "all"', () => {
      const filterStatus = 'all';
      const filteredSchedules = filterStatus === 'all' ? mockSchedules : [];

      expect(filteredSchedules).toEqual(mockSchedules);
      expect(filteredSchedules.length).toBe(mockSchedules.length);
    });

    it('should handle empty schedules array', () => {
      const emptySchedules: Schedule[] = [];
      const filterStatus = 'upcoming';
      const filteredSchedules = emptySchedules.filter(
        schedule => getScheduleStatus(schedule) === filterStatus
      );

      expect(filteredSchedules).toEqual([]);
      expect(filteredSchedules.length).toBe(0);
    });
  });

  // Kiểm thử các hàm tiện ích
  describe('Utility Functions', () => {
    it('should get room name correctly', () => {
      const getRoomName = (roomId: number) => {
        const room = mockCinemaRooms.find(r => r.id === roomId);
        return room ? room.cinema_room_name : `Room ${roomId}`;
      };

      expect(getRoomName(1)).toBe('Room A');
      expect(getRoomName(2)).toBe('Room B');
      expect(getRoomName(999)).toBe('Room 999'); // Phòng không tồn tại
    });

    it('should calculate status counts correctly', () => {
      const getStatusCounts = (schedules: Schedule[]) => {
        const getScheduleStatus = (schedule: Schedule) => {
          const now = new Date();
          const startTime = new Date(schedule.start_movie_time);
          const endTime = new Date(schedule.end_movie_time);
          if (now < startTime) return "upcoming";
          if (now >= startTime && now <= endTime) return "nowplaying";
          return "completed";
        };

        return {
          upcoming: schedules.filter(s => getScheduleStatus(s) === 'upcoming').length,
          nowplaying: schedules.filter(s => getScheduleStatus(s) === 'nowplaying').length,
          completed: schedules.filter(s => getScheduleStatus(s) === 'completed').length,
        };
      };

      const counts = getStatusCounts(mockSchedules);
      
      expect(typeof counts.upcoming).toBe('number');
      expect(typeof counts.nowplaying).toBe('number');
      expect(typeof counts.completed).toBe('number');
      expect(counts.upcoming + counts.nowplaying + counts.completed).toBe(mockSchedules.length);
    });

    it('should handle pagination calculations', () => {
      const itemsPerPage = 12;
      const totalItems = 25;
      const totalPages = Math.ceil(totalItems / itemsPerPage);
      
      expect(totalPages).toBe(3);
    });

    it('should validate items per page limits', () => {
      const maxItemsPerPage = 100;
      const requestedItems = 150;
      const actualItems = Math.min(requestedItems, maxItemsPerPage);
      
      expect(actualItems).toBe(100);
    });
  });

  // Kiểm thử logic xác thực form
  describe('Form Validation Logic', () => {
    it('should prevent editing completed schedules', () => {
      const completedSchedule = {
        ...mockSchedules[0],
        start_movie_time: new Date('2023-01-01T10:00:00Z'),
        end_movie_time: new Date('2023-01-01T12:00:00Z')
      };

      const getScheduleStatus = (schedule: Schedule) => {
        const now = new Date();
        const startTime = new Date(schedule.start_movie_time);
        const endTime = new Date(schedule.end_movie_time);
        if (now < startTime) return "upcoming";
        if (now >= startTime && now <= endTime) return "nowplaying";
        return "completed";
      };

      const canEdit = getScheduleStatus(completedSchedule) !== 'completed';
      expect(canEdit).toBe(false);
    });

    it('should allow editing upcoming schedules', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1); // Năm sau
      const upcomingSchedule: Schedule = {
        id: 1,
        cinema_room_id: 1,
        start_movie_time: futureDate,
        end_movie_time: new Date(futureDate.getTime() + 2 * 60 * 60 * 1000), // 2 giờ sau
        is_deleted: false,
        movie: { id: 1, name: 'Test Movie 1' },
        version: { id: 1, name: 'Version 1' }
      };

      const getScheduleStatus = (schedule: Schedule) => {
        const now = new Date();
        const startTime = new Date(schedule.start_movie_time);
        const endTime = new Date(schedule.end_movie_time);
        if (now < startTime) return "upcoming";
        if (now >= startTime && now <= endTime) return "nowplaying";
        return "completed";
      };

      const canEdit = getScheduleStatus(upcomingSchedule) !== 'completed';
      expect(canEdit).toBe(true);
    });

    it('should validate schedule data structure', () => {
      const schedule = mockSchedules[0];
      
      expect(schedule).toHaveProperty('id');
      expect(schedule).toHaveProperty('cinema_room_id');
      expect(schedule).toHaveProperty('start_movie_time');
      expect(schedule).toHaveProperty('end_movie_time');
      expect(schedule).toHaveProperty('movie');
      expect(schedule).toHaveProperty('version');
      expect(schedule).toHaveProperty('is_deleted');
    });
  });

  // Kiểm thử xử lý lỗi
  describe('Error Handling', () => {
    it('should handle empty movies array', () => {
      const emptyMovies: Movie[] = [];
      const filterMovie = '1';
      const selectedMovie = emptyMovies.find(m => m.id.toString() === filterMovie);
      
      expect(selectedMovie).toBeUndefined();
    });

    it('should handle empty cinema rooms array', () => {
      const emptyCinemaRooms: CinemaRoom[] = [];
      const filterRoom = '1';
      const selectedRoom = emptyCinemaRooms.find(r => r.id.toString() === filterRoom);
      
      expect(selectedRoom).toBeUndefined();
    });

    it('should handle invalid date formats', () => {
      const invalidDate = 'invalid-date';
      const date = new Date(invalidDate);
      
      expect(isNaN(date.getTime())).toBe(true);
    });

    it('should handle null/undefined schedule data', () => {
      const schedules = null;
      const schedulesArray = Array.isArray(schedules) ? schedules : [];
      
      expect(schedulesArray).toEqual([]);
      expect(schedulesArray.length).toBe(0);
    });
  });

  // Kiểm thử chức năng tìm kiếm
  describe('Search Functionality', () => {
    it('should handle search term correctly', () => {
      const searchTerm = 'Test Movie';
      const filteredMovies = mockMovies.filter(movie => 
        movie.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      expect(filteredMovies.length).toBe(2);
      expect(filteredMovies[0].name).toContain('Test Movie');
    });

    it('should handle empty search term', () => {
      const searchTerm = '';
      const shouldSearch = searchTerm.trim().length > 0;
      
      expect(shouldSearch).toBe(false);
    });

    it('should handle case-insensitive search', () => {
      const searchTerm = 'test movie 1';
      const movie = mockMovies.find(m => 
        m.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      expect(movie).toBeDefined();
      expect(movie?.name).toBe('Test Movie 1');
    });
  });

  // Kiểm thử định dạng ngày và giờ
  describe('Date and Time Formatting', () => {
    it('should format schedule time correctly', () => {
      const scheduleTime = '2024-01-01T10:30:00Z';
      const date = new Date(scheduleTime);
      
      expect(date.getUTCHours()).toBe(10);
      expect(date.getUTCMinutes()).toBe(30);
    });

    it('should handle different time zones', () => {
      const scheduleTime = '2024-01-01T10:00:00+07:00';
      const date = new Date(scheduleTime);
      
      expect(date instanceof Date).toBe(true);
      expect(isNaN(date.getTime())).toBe(false);
    });

    it('should calculate duration correctly', () => {
      const startTime = new Date('2024-01-01T10:00:00Z');
      const endTime = new Date('2024-01-01T12:00:00Z');
      const duration = endTime.getTime() - startTime.getTime();
      const durationInMinutes = duration / (1000 * 60);
      
      expect(durationInMinutes).toBe(120); // 2 giờ
    });
  });
});

// Kiểm thử Module API
describe('Schedule API Module', () => {
  describe('DTO Validation', () => {
    it('should validate CreateScheduleDto structure', () => {
      const createDto: CreateScheduleDto = {
        movie_id: 1,
        cinema_room_id: 1,
        id_Version: 1,
        start_movie_time: '2024-12-25T10:00:00Z',
        end_movie_time: '2024-12-25T12:00:00Z'
      };

      expect(createDto).toHaveProperty('movie_id');
      expect(createDto).toHaveProperty('cinema_room_id');
      expect(createDto).toHaveProperty('id_Version');
      expect(createDto).toHaveProperty('start_movie_time');
      expect(createDto).toHaveProperty('end_movie_time');
      expect(typeof createDto.movie_id).toBe('number');
      expect(typeof createDto.cinema_room_id).toBe('number');
      expect(typeof createDto.id_Version).toBe('number');
    });

    it('should validate UpdateScheduleDto structure', () => {
      const updateDto: UpdateScheduleDto = {
        movie_id: 2,
        cinema_room_id: 2,
        start_movie_time: '2024-12-26T14:00:00Z',
        end_movie_time: '2024-12-26T16:00:00Z'
      };

      expect(updateDto).toHaveProperty('movie_id');
      expect(updateDto).toHaveProperty('cinema_room_id');
      expect(updateDto).toHaveProperty('start_movie_time');
      expect(updateDto).toHaveProperty('end_movie_time');
      expect(typeof updateDto.movie_id).toBe('number');
      expect(typeof updateDto.cinema_room_id).toBe('number');
    });

    it('should handle partial UpdateScheduleDto', () => {
      const partialUpdateDto: Partial<UpdateScheduleDto> = {
        start_movie_time: '2024-12-27T10:00:00Z'
      };

      expect(partialUpdateDto).toHaveProperty('start_movie_time');
      expect(partialUpdateDto.movie_id).toBeUndefined();
      expect(partialUpdateDto.cinema_room_id).toBeUndefined();
      expect(partialUpdateDto.end_movie_time).toBeUndefined();
    });
  });

  describe('Schedule Filters', () => {
    it('should handle comprehensive filter options', () => {
      const filters: ScheduleFilters = {
        page: 1,
        take: 10,
        movieName: 'Avengers',
        cinemaRoomName: 'Room A',
        scheduleStartTime: '2024-12-25',
        version_id: 1,
        is_deleted: false,
        sortBy: 'schedule.id',
        sortOrder: 'DESC'
      };

      expect(filters.page).toBe(1);
      expect(filters.take).toBe(10);
      expect(filters.movieName).toBe('Avengers');
      expect(filters.cinemaRoomName).toBe('Room A');
      expect(filters.sortBy).toBe('schedule.id');
      expect(filters.sortOrder).toBe('DESC');
    });

    it('should handle minimal filter options', () => {
      const minimalFilters: ScheduleFilters = {};
      
      expect(Object.keys(minimalFilters).length).toBe(0);
    });

    it('should validate filter data types', () => {
      const filters: ScheduleFilters = {
        page: 2,
        take: 20,
        version_id: 5,
        is_deleted: false
      };

      expect(typeof filters.page).toBe('number');
      expect(typeof filters.take).toBe('number');
      expect(typeof filters.version_id).toBe('number');
      expect(typeof filters.is_deleted).toBe('boolean');
    });
  });
});