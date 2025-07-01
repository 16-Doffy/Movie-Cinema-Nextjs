# Luồng Booking Vé Phim - User Perspective

## Tổng Quan Luồng Hoạt Động

Luồng booking vé phim được thiết kế theo mô hình real-time với socket connection để xử lý việc hold ghế trên Redis. Dưới đây là chi tiết từng bước:

## 1. Chọn Phim (Movie Selection)

**Component:** `src/components/features/search/MovieCard/`
**API:** `moviesApi.getAll()`

- User chọn phim từ danh sách
- Chuyển đến trang `Room&Showtime` với `movieId`

## 2. Chọn Suất Chiếu (Room & Showtime)

**Component:** `src/components/features/Room&Showtime/Room&showtime.tsx`
**API:** `schedulesApi.getAll({ movieId })`
**Hook:** `useRoomShowtime`

### Logic Chính:
```typescript
// 1. Fetch schedules theo movieId
const fetchShowtimesByMovie = async (params: {
  movieId: string;
  date?: string;
  cinemaRoomId?: string;
}): Promise<ShowTime[]>

// 2. Lọc theo ngày
const availableDates = useMemo(() => {
  return Array.from(
    new Set(showtimes.map((s) => formatDateToISOString(parseShowtimeDate(s.start_movie_time))))
  ).sort();
}, [showtimes]);

// 3. Lọc suất chiếu theo ngày được chọn
const filteredShowtimes = useMemo(() => {
  return showtimes.filter((showtime) =>
    formatDateToISOString(parseShowtimeDate(showtime.start_movie_time)) === selectedDateStr
  );
}, [showtimes, selectedDateStr]);
```

### Cải Thiện Đã Thực Hiện:
- ✅ **Caching**: Cache dữ liệu 5 phút
- ✅ **Error Handling**: Loading states và retry mechanism
- ✅ **Type Safety**: Convert Schedule ↔ ShowTime
- ✅ **Performance**: useMemo cho expensive calculations

## 3. Chọn Ghế (Seat Selection)

**Component:** `src/components/features/seat/SeatMap/SeatMap.tsx`
**API:** `seatsApi.getScheduleSeats(scheduleId)`
**Hook:** `useUserSeats`
**Socket:** Real-time seat status updates

### API Endpoints:
- `GET /scheduleseat/{scheduleId}`: Lấy danh sách ghế và trạng thái
- `GET /seat-types`: Lấy loại ghế và giá

### Socket Events:
```typescript
// Hold ghế
socketService.holdSeats(scheduleId, seatIds);

// Release ghế
socketService.releaseSeats(scheduleId, seatIds);

// Listen updates
socketService.onSeatHoldUpdate(callback);
socketService.onSeatBookedUpdate(callback);
socketService.onSeatCancelHoldUpdate(callback);
```

### Logic Seat Selection:
```typescript
const handleSelectSeat = (seat: SeatMapSeat) => {
  if (!scheduleIdNumber) return;

  if (selectedSeats.find(s => s.id === seat.id)) {
    // Bỏ chọn ghế
    setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    socketService.releaseSeats(scheduleIdNumber, [seat.id]);
  } else {
    // Chọn ghế
    setSelectedSeats([...selectedSeats, seat]);
    socketService.holdSeats(scheduleIdNumber, [seat.id]);
  }
};
```

## 4. Luồng Socket và Redis

### Socket Service (`src/lib/socket.ts`):
```typescript
class SocketService {
  // Join schedule room
  joinSchedule(scheduleId: number) {
    this.socket.emit("join_schedule", { schedule_id: scheduleId });
  }

  // Hold seats
  holdSeats(scheduleId: number, seatIds: string[]) {
    this.socket.emit("hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });
  }

  // Release seats
  releaseSeats(scheduleId: number, seatIds: string[]) {
    this.socket.emit("cancel_hold_seat", {
      seatIds: seatIds,
      schedule_id: scheduleId,
    });
  }
}
```

### Seat Status Enum:
```typescript
export enum SeatStatus {
  NOT_YET = 1,    // Available
  HELD = 2,       // Reserved (temporary)
  BOOKED = 3,     // Occupied (permanent)
}
```

## 5. Admin vs User Flow

### Admin Flow (`src/components/admin/employee-booking/`):
- **Complete booking flow**: Movie → Schedule → Seats → Products → Payment
- **Real-time updates**: Socket integration cho seat management
- **Orphan seat handling**: Logic kiểm tra ghế đơn lẻ
- **Cart management**: Thêm vé và sản phẩm vào giỏ hàng

### User Flow (`src/components/features/`):
- **Simplified flow**: Movie → Schedule → Seats → Payment
- **Direct booking**: Không có cart, booking trực tiếp
- **Socket integration**: Real-time seat status

## 6. API Structure

### Schedules API:
```typescript
// GET /schedules?movieId={id}&date={date}&cinemaRoomId={id}
const schedulesApi = {
  getAll: async (params?: { movieId?: string; date?: string; cinemaRoomId?: string }),
  getById: async (id: number): Promise<Schedule | undefined>,
  create: async (data: CreateScheduleDto),
  update: async (id: number, data: UpdateScheduleDto),
  delete: async (id: number),
}
```

### Seats API:
```typescript
// GET /scheduleseat/{scheduleId}
const seatsApi = {
  getScheduleSeats: async (scheduleId: number): Promise<ScheduleSeat[]>,
  getSeatTypes: async (): Promise<SeatType[]>,
  getAllSeats: async (): Promise<Seat[]>,
  // ... admin operations
}
```

## 7. Data Flow

### 1. Movie Selection:
```
User clicks movie → Navigate to /room&showtime?movieId={id}
```

### 2. Schedule Loading:
```
useRoomShowtime hook → schedulesApi.getAll() → Cache data → Filter by date
```

### 3. Seat Loading:
```
useUserSeats hook → seatsApi.getScheduleSeats() → Map status → Socket connection
```

### 4. Seat Selection:
```
User clicks seat → Socket hold/release → Real-time updates → UI refresh
```

### 5. Booking:
```
Selected seats → Payment → Book seats → Release held seats
```

## 8. Error Handling

### Network Errors:
- Retry mechanism cho API calls
- Fallback UI khi không có dữ liệu
- Loading states cho user feedback

### Socket Errors:
- Auto-reconnect khi mất kết nối
- Error callbacks cho user notification
- Graceful degradation khi socket không khả dụng

### Data Validation:
- Type checking cho API responses
- Null/undefined handling
- Status mapping validation

## 9. Performance Optimizations

### Caching:
- Schedule data cache (5 phút)
- Seat data cache
- Movie data cache

### Memoization:
- `useMemo` cho expensive calculations
- `useCallback` cho event handlers
- React.memo cho components

### Lazy Loading:
- Dynamic imports cho heavy components
- Code splitting theo routes
- Image optimization

## 10. Security Considerations

### Authentication:
- JWT token validation
- Role-based access control
- API endpoint protection

### Seat Holding:
- Timeout cho held seats
- Conflict resolution
- Rate limiting

### Data Validation:
- Input sanitization
- SQL injection prevention
- XSS protection

## 11. Testing Strategy

### Unit Tests:
- Hook testing với React Testing Library
- API mocking
- Socket event testing

### Integration Tests:
- End-to-end booking flow
- Socket connection testing
- Error scenario testing

### Performance Tests:
- Load testing cho socket connections
- API response time testing
- Memory usage monitoring

## 12. Deployment Considerations

### Environment Variables:
- API endpoints
- Socket server URL
- Redis configuration

### Build Optimization:
- Bundle size optimization
- Tree shaking
- Code splitting

### Monitoring:
- Error tracking
- Performance monitoring
- User analytics

---

## Kết Luận

Luồng booking vé phim được thiết kế với kiến trúc real-time, sử dụng Socket.IO để xử lý việc hold ghế trên Redis. Hệ thống đảm bảo:

1. **Real-time updates**: Ghế được cập nhật ngay lập tức
2. **Scalability**: Redis cache cho seat management
3. **User Experience**: Smooth flow từ chọn phim đến thanh toán
4. **Error Handling**: Graceful error handling và recovery
5. **Performance**: Caching và optimization strategies

Admin flow cung cấp đầy đủ tính năng quản lý, trong khi user flow được tối ưu cho trải nghiệm đơn giản và nhanh chóng. 