# Logic Lấy Ra Suất Chiếu - Documentation

## Tổng Quan

Component `Room&Showtime` được sử dụng để hiển thị và quản lý các suất chiếu phim cho một bộ phim cụ thể. Logic chính bao gồm việc fetch dữ liệu từ API, lọc theo ngày, và hiển thị cho người dùng.

## Cấu Trúc Dữ Liệu

### Types
```typescript
interface ShowTime {
  id: number;
  cinema_room_id: number;
  start_movie_time: string;  // ISO string format
  end_movie_time: string;    // ISO string format
  movie: {
    id: number;
    name: string;
  };
  version: Version;
}

interface Movie {
  id: number;
  name: string;
  // ... other properties
}
```

## Logic Chính

### 1. Fetch Dữ Liệu Suất Chiếu

**Hook: `useRoomShowtime`**
- Sử dụng `schedulesApi.getAll()` để lấy danh sách suất chiếu
- Hỗ trợ caching với thời gian cache 5 phút
- Xử lý error và retry mechanism
- Convert `Schedule` type sang `ShowTime` type

```typescript
const fetchShowtimesByMovie = async (params: {
  movieId: string;
  date?: string;
  cinemaRoomId?: string;
}): Promise<ShowTime[]>
```

### 2. Xử Lý Date và Filtering

**Utility Functions:**
- `formatDateToISOString()`: Convert Date sang ISO string format
- `isSameDate()`: So sánh 2 ngày có giống nhau không
- `parseShowtimeDate()`: Parse string date sang Date object

**Logic Lọc:**
1. **Tạo danh sách ngày có suất chiếu:**
   ```typescript
   const availableDates = useMemo(() => {
     return Array.from(
       new Set(showtimes.map((s) => formatDateToISOString(parseShowtimeDate(s.start_movie_time))))
     ).sort();
   }, [showtimes]);
   ```

2. **Lọc suất chiếu theo ngày được chọn:**
   ```typescript
   const filteredShowtimes = useMemo(() => {
     return showtimes.filter((showtime) =>
       formatDateToISOString(parseShowtimeDate(showtime.start_movie_time)) === selectedDateStr
     );
   }, [showtimes, selectedDateStr]);
   ```

3. **Sắp xếp theo thời gian:**
   ```typescript
   const getShowtimesForDay = (date: Date) =>
     showtimes.filter((showtime) => {
       const showtimeDate = parseShowtimeDate(showtime.start_movie_time);
       return isSameDate(showtimeDate, date);
     }).sort((a, b) => parseShowtimeDate(a.start_movie_time).getTime() - parseShowtimeDate(b.start_movie_time).getTime());
   ```

### 3. State Management

**States chính:**
- `showtimes`: Danh sách tất cả suất chiếu
- `selectedDateStr`: Ngày được chọn (ISO string format)
- `selectedShowtimeId`: ID suất chiếu được chọn
- `expandedDays`: Quản lý ngày mở rộng để xem thêm

**Effects:**
- Fetch dữ liệu khi `movie.id` thay đổi
- Tự động chọn ngày đầu tiên có suất chiếu
- Cập nhật danh sách ngày khi `showtimes` thay đổi

## Cải Thiện Đã Thực Hiện

### 1. Performance
- **Caching**: Cache dữ liệu trong 5 phút để giảm API calls
- **useMemo**: Tối ưu việc tính toán `availableDates` và `filteredShowtimes`
- **useCallback**: Tránh re-render không cần thiết

### 2. Error Handling
- **Loading states**: Hiển thị trạng thái loading
- **Error states**: Hiển thị lỗi và cho phép retry
- **Fallback**: Xử lý trường hợp không có dữ liệu

### 3. Type Safety
- **Type conversion**: Utility function để convert giữa `Schedule` và `ShowTime`
- **Consistent date handling**: Sử dụng utility functions để xử lý date nhất quán
- **Type checking**: Kiểm tra type trước khi sử dụng

### 4. User Experience
- **Auto-selection**: Tự động chọn ngày đầu tiên có suất chiếu
- **Visual feedback**: Hiển thị suất chiếu được chọn
- **Responsive design**: Grid layout tự động điều chỉnh

## API Endpoints

### Schedules API
- `GET /schedules?movieId={id}&date={date}&cinemaRoomId={id}`: Lấy danh sách suất chiếu
- `GET /schedules/{id}`: Lấy chi tiết suất chiếu
- `POST /schedules`: Tạo suất chiếu mới
- `PUT /schedules/{id}`: Cập nhật suất chiếu
- `DELETE /schedules/{id}`: Xóa suất chiếu

## Cách Sử Dụng

```typescript
import { RoomShowtime } from '@/components/features/Room&Showtime/Room&showtime';

const movie = {
  id: 1,
  name: "Avengers: Endgame",
  // ... other properties
};

<RoomShowtime movie={movie} />
```

## Troubleshooting

### Lỗi Thường Gặp
1. **Type mismatch**: Đảm bảo `movie.id` được convert sang string khi gọi API
2. **Date parsing**: Sử dụng utility functions để xử lý date nhất quán
3. **Cache issues**: Clear cache khi cần thiết bằng `clearCache()`

### Debug
- Kiểm tra Network tab để xem API calls
- Console logs để debug data flow
- React DevTools để kiểm tra state changes 